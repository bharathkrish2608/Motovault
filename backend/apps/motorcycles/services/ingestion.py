"""
Ingestion service mapping API Ninjas motorcycle payloads into MotoVault's
catalogue hierarchy while enforcing idempotency, verification workflow,
generation disambiguation, and pricing isolation.
"""

from dataclasses import dataclass, field
from typing import Any

from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.motorcycles.models import (
    Brand,
    DataImportLog,
    DataSource,
    MotorcycleGeneration,
    MotorcycleModel,
    MotorcycleSpecification,
    MotorcycleVariant,
    MotorcycleYear,
)
from .api_ninjas_client import ApiNinjasClient
from .parsers import (
    _clean_str,
    compute_payload_hash,
    normalize_category,
    parse_abs_type,
    parse_brake_disc_mm,
    parse_cooling,
    parse_displacement_cc,
    parse_distance_mm,
    parse_fuel_capacity_litres,
    parse_gearbox_gears,
    parse_mileage_kmpl,
    parse_power,
    parse_speed_kmph,
    parse_torque,
    parse_transmission_type,
    parse_weight_kg,
    split_model_and_variant,
)


@dataclass
class ImportSummary:
    """Summary of an API Ninjas import run."""

    fetched: int = 0
    processed: int = 0
    created: int = 0
    updated: int = 0
    skipped_idempotent: int = 0
    skipped_verified: int = 0
    failed: int = 0
    errors: list[dict[str, Any]] = field(default_factory=list)
    log_id: str | None = None
    dry_run: bool = False


class ApiNinjasIngestionService:
    """Service that fetches and ingests motorcycle records from API Ninjas."""

    SOURCE_NAME = "API Ninjas"
    DISPLACEMENT_TOLERANCE_CC = 15.0

    def __init__(self, client: ApiNinjasClient | None = None):
        self.client = client or ApiNinjasClient()

    def get_or_create_data_source(self) -> DataSource:
        source, _ = DataSource.objects.get_or_create(
            name=self.SOURCE_NAME,
            defaults={
                "source_type": "REST_API",
                "website_url": "https://api-ninjas.com/api/motorcycles",
                "api_endpoint": "https://api.api-ninjas.com/v1/motorcycles",
                "documentation_url": "https://api-ninjas.com/api/motorcycles",
                "description": "API Ninjas Motorcycles REST API",
                "active": True,
            },
        )
        return source

    @staticmethod
    def _unique_slug(model_cls, base_value: str) -> str:
        base_slug = slugify(base_value) or "item"
        candidate = base_slug[:255]
        counter = 2
        while model_cls.objects.filter(slug=candidate).exists():
            suffix = f"-{counter}"
            candidate = f"{base_slug[:255 - len(suffix)]}{suffix}"
            counter += 1
        return candidate

    def _resolve_brand(self, make_name: str) -> Brand:
        brand = Brand.objects.filter(name__iexact=make_name).first()
        if brand:
            return brand
        return Brand.objects.create(
            name=make_name[:255],
            slug=self._unique_slug(Brand, make_name),
        )

    def _resolve_model(
        self, brand: Brand, model_name: str, category: str | None
    ) -> MotorcycleModel:
        model_obj = MotorcycleModel.objects.filter(
            brand=brand, name__iexact=model_name
        ).first()
        if model_obj:
            return model_obj
        return MotorcycleModel.objects.create(
            brand=brand,
            name=model_name[:255],
            slug=self._unique_slug(MotorcycleModel, f"{brand.name}-{model_name}"),
            category=category,
            launch_year=None,
        )

    def _resolve_generation(
        self,
        model_obj: MotorcycleModel,
        year_val: int,
        displacement_cc,
    ) -> tuple[MotorcycleGeneration, bool]:
        """
        Disambiguate generations by year bounds and displacement tolerance.
        Returns (generation, needs_review_due_to_divergence).
        """
        generations = list(model_obj.generations.all())
        if not generations:
            code = (
                f"GEN-{int(round(float(displacement_cc)))}CC"
                if displacement_cc is not None
                else "GEN1"
            )
            gen_name = (
                f"{model_obj.name} ({int(round(float(displacement_cc)))}cc Platform)"
                if displacement_cc is not None
                else f"{model_obj.name} Gen 1"
            )
            gen = MotorcycleGeneration.objects.create(
                model=model_obj,
                code=code[:100],
                name=gen_name[:255],
                slug=self._unique_slug(MotorcycleGeneration, f"{model_obj.slug}-{code}"),
                production_start_year=year_val,
                is_current=True,
            )
            return gen, False

        # Check existing generations matching year range
        year_matching_gens = [
            g
            for g in generations
            if g.production_start_year <= year_val
            and (g.production_end_year is None or year_val <= g.production_end_year)
        ]

        if displacement_cc is not None:
            target_cc = float(displacement_cc)
            for gen in year_matching_gens:
                sample_spec = (
                    MotorcycleSpecification.objects.filter(
                        variant__year__generation=gen,
                        displacement_cc__isnull=False,
                    )
                    .values_list("displacement_cc", flat=True)
                    .first()
                )
                if sample_spec is None:
                    return gen, False
                if abs(float(sample_spec) - target_cc) <= self.DISPLACEMENT_TOLERANCE_CC:
                    return gen, False

            # Displacement diverged beyond tolerance -> create new platform generation & flag review
            code = f"GEN-{int(round(target_cc))}CC"
            existing_code = model_obj.generations.filter(code=code).first()
            if existing_code:
                return existing_code, True
            gen = MotorcycleGeneration.objects.create(
                model=model_obj,
                code=code[:100],
                name=f"{model_obj.name} ({int(round(target_cc))}cc Platform)"[:255],
                slug=self._unique_slug(MotorcycleGeneration, f"{model_obj.slug}-{code}"),
                production_start_year=year_val,
                is_current=True,
            )
            return gen, True

        if year_matching_gens:
            return year_matching_gens[0], False
        return generations[0], False

    def _build_spec_fields(self, record: dict[str, Any]) -> dict[str, Any]:
        power_ps, power_rpm = parse_power(record.get("power"))
        torque_nm, torque_rpm = parse_torque(record.get("torque"))

        return {
            "displacement_cc": parse_displacement_cc(record.get("displacement")),
            "engine_type": _clean_str(record.get("engine"), 150),
            "max_power_ps": power_ps,
            "max_power_rpm": power_rpm,
            "max_torque_nm": torque_nm,
            "max_torque_rpm": torque_rpm,
            "cooling_system": parse_cooling(record.get("cooling")),
            "fuel_system": _clean_str(record.get("fuel_system"), 100),
            "transmission_type": parse_transmission_type(
                record.get("transmission") or record.get("transmission_type")
            ),
            "gearbox_gears": parse_gearbox_gears(record.get("gearbox")),
            "clutch_type": _clean_str(record.get("clutch"), 100),
            "front_suspension": _clean_str(record.get("front_suspension"), 150),
            "rear_suspension": _clean_str(record.get("rear_suspension"), 150),
            "front_brake_type": _clean_str(record.get("front_brakes"), 60),
            "front_disc_diameter_mm": parse_brake_disc_mm(record.get("front_brakes")),
            "rear_brake_type": _clean_str(record.get("rear_brakes"), 60),
            "rear_disc_diameter_mm": parse_brake_disc_mm(record.get("rear_brakes")),
            "abs_type": parse_abs_type(record.get("front_brakes"), record.get("rear_brakes")),
            "front_tyre_spec": _clean_str(record.get("front_tire"), 50),
            "rear_tyre_spec": _clean_str(record.get("rear_tire"), 50),
            "seat_height_mm": parse_distance_mm(record.get("seat_height")),
            "ground_clearance_mm": parse_distance_mm(record.get("ground_clearance")),
            "wheelbase_mm": parse_distance_mm(record.get("wheelbase")),
            "fuel_capacity_litres": parse_fuel_capacity_litres(record.get("fuel_capacity")),
            "kerb_weight_kg": parse_weight_kg(record.get("total_weight")),
            "overall_length_mm": parse_distance_mm(record.get("total_length")),
            "overall_width_mm": parse_distance_mm(record.get("total_width")),
            "overall_height_mm": parse_distance_mm(record.get("total_height")),
            "top_speed_kmph": parse_speed_kmph(record.get("top_speed")),
            "claimed_mileage_kmpl": parse_mileage_kmpl(record.get("fuel_consumption")),
        }

    def ingest_record(
        self,
        record: dict[str, Any],
        source: DataSource,
        summary: ImportSummary,
    ) -> None:
        """Ingest a single API Ninjas motorcycle record."""
        make_name = _clean_str(record.get("make"), 255)
        model_name = _clean_str(record.get("model"), 255)
        raw_year = record.get("year")

        if not make_name or not model_name or raw_year is None:
            raise ValueError("Record missing required identity field(s): make, model, or year.")

        try:
            year_val = int(str(raw_year).strip())
        except (ValueError, TypeError) as exc:
            raise ValueError(f"Invalid year value: {raw_year!r}") from exc

        if year_val < 1885 or year_val > 2100:
            raise ValueError(f"Year out of valid range: {year_val}")

        payload_hash = compute_payload_hash(record)
        category = normalize_category(record.get("type"))
        spec_fields = self._build_spec_fields(record)
        displacement_cc = spec_fields["displacement_cc"]
        engine_cc = int(round(float(displacement_cc))) if displacement_cc is not None else None
        transmission = _clean_str(
            record.get("transmission") or record.get("transmission_type"), 100
        )
        fuel_type = "Electric" if category == "Electric" else "Petrol"

        with transaction.atomic():
            brand = self._resolve_brand(make_name)
            known_parents = set(brand.models.values_list("name", flat=True))
            canonical_model_name, variant_name = split_model_and_variant(
                make_name, model_name, known_parent_models=known_parents
            )
            model_obj = self._resolve_model(brand, canonical_model_name, category)
            gen_obj, diverged = self._resolve_generation(model_obj, year_val, displacement_cc)
            year_obj, _ = MotorcycleYear.objects.get_or_create(
                generation=gen_obj,
                year=year_val,
                defaults={"is_market_available": True},
            )

            existing = MotorcycleVariant.objects.filter(
                year=year_obj, name=variant_name
            ).first()

            if existing is None:
                verification = "NEEDS_REVIEW" if diverged else "UNVERIFIED"
                variant = MotorcycleVariant.objects.create(
                    year=year_obj,
                    data_source=source,
                    name=variant_name,
                    slug=self._unique_slug(
                        MotorcycleVariant,
                        f"{brand.name}-{canonical_model_name}-{year_val}-{variant_name}",
                    ),
                    engine_cc=engine_cc,
                    transmission=transmission,
                    fuel_type=fuel_type,
                    verification_status=verification,
                    raw_api_payload=record,
                    payload_hash=payload_hash,
                    last_synced_at=timezone.now(),
                )
                MotorcycleSpecification.objects.create(variant=variant, **spec_fields)
                summary.created += 1
                return

            # Existing variant: NEVER overwrite manually VERIFIED records
            if existing.verification_status == "VERIFIED":
                summary.skipped_verified += 1
                return

            # Idempotent skip if payload hash matches
            if existing.payload_hash == payload_hash:
                summary.skipped_idempotent += 1
                return

            # Changed upstream payload on non-verified record -> update and flag NEEDS_REVIEW
            existing.data_source = source
            existing.engine_cc = engine_cc
            existing.transmission = transmission
            existing.fuel_type = fuel_type
            existing.verification_status = "NEEDS_REVIEW"
            existing.raw_api_payload = record
            existing.payload_hash = payload_hash
            existing.last_synced_at = timezone.now()
            existing.save(
                update_fields=[
                    "data_source",
                    "engine_cc",
                    "transmission",
                    "fuel_type",
                    "verification_status",
                    "raw_api_payload",
                    "payload_hash",
                    "last_synced_at",
                    "updated_at",
                ]
            )
            MotorcycleSpecification.objects.update_or_create(
                variant=existing,
                defaults=spec_fields,
            )
            summary.updated += 1

    def import_motorcycles(
        self,
        *,
        make: str | None = None,
        model: str | None = None,
        year: int | None = None,
        offset: int | None = None,
        limit: int | None = None,
        dry_run: bool = False,
    ) -> ImportSummary:
        """Fetch records from API Ninjas and ingest them with audit logging."""
        summary = ImportSummary(dry_run=dry_run)
        records = self.client.fetch_motorcycles(
            make=make, model=model, year=year, offset=offset
        )
        if limit is not None and limit >= 0:
            records = records[:limit]

        summary.fetched = len(records)

        if dry_run:
            for idx, record in enumerate(records):
                summary.processed += 1
                make_name = _clean_str(record.get("make"), 255)
                model_name = _clean_str(record.get("model"), 255)
                raw_year = record.get("year")
                try:
                    if not make_name or not model_name or raw_year is None:
                        raise ValueError("Missing required identity field(s): make, model, or year.")
                    int(str(raw_year).strip())
                    summary.created += 1
                except Exception as exc:
                    summary.failed += 1
                    summary.errors.append({"index": idx, "error": str(exc)})
            return summary

        source = self.get_or_create_data_source()
        log = DataImportLog.objects.create(source=source, status="RUNNING")
        summary.log_id = str(log.id)

        for idx, record in enumerate(records):
            summary.processed += 1
            try:
                self.ingest_record(record, source, summary)
            except Exception as exc:
                summary.failed += 1
                summary.errors.append(
                    {
                        "index": idx,
                        "make": record.get("make"),
                        "model": record.get("model"),
                        "year": record.get("year"),
                        "error": str(exc),
                    }
                )

        if summary.failed == 0:
            log_status = "SUCCESS"
        elif summary.failed < summary.processed:
            log_status = "PARTIAL_FAILURE"
        else:
            log_status = "FAILED"

        log.status = log_status
        log.completed_at = timezone.now()
        log.records_processed = summary.processed
        log.records_successful = summary.processed - summary.failed
        log.records_failed = summary.failed
        log.error_details = summary.errors or None
        log.save()

        return summary
