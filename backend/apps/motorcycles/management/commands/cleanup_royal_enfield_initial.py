"""
Controlled cleanup command for the initial five API Ninjas Royal Enfield records.

Usage:
    # Preview checks and planned changes without writing to PostgreSQL:
    python manage.py cleanup_royal_enfield_initial --dry-run

    # Execute atomically after reviewing dry-run output:
    python manage.py cleanup_royal_enfield_initial --confirm
"""

import re
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.motorcycles.models import (
    Brand,
    MotorcycleGeneration,
    MotorcycleModel,
    MotorcycleSpecification,
    MotorcycleVariant,
    MotorcycleYear,
)

BRAND_ID = "2c9f2e28-1a4f-49ba-8db0-c714ed72c1e2"

SURVIVING_MODEL_SPECS = {
    "de847b30-e649-4ff3-a5ff-ee39b1518d3c": "Bullet 350",
    "4b8499a9-1c7c-4c4a-8c19-b44cddb6a9b8": "Classic 350",
    "8e24f44c-c0e6-4eef-b64b-0b231dfa97a0": "Continental GT 650",
    "1afe336e-4d03-4486-90ad-051483c0d538": "HNTR 350",
}

GT_MODEL_ID = "8e24f44c-c0e6-4eef-b64b-0b231dfa97a0"
GT_GEN_ID = "92b156e0-e1d0-43ae-8772-b545df57e812"
GT_YEAR_ID = "f750de7b-ac5a-4a13-9bcb-704558d5cb34"
GT_STANDARD_VAR_ID = "dcb29967-d46f-462a-b824-4476612c2c5b"

DUP_MODEL_ID = "6aeba23a-668d-49f2-8e0f-807c96ca91e3"
DUP_GEN_ID = "e89c341a-6edb-4718-aad9-d90f87b2d48f"
DUP_YEAR_ID = "0163bbd6-8681-45ef-abde-504deb4819b0"
THUNDER_VAR_ID = "35009c51-d818-41f8-8f06-647e13f00c76"

THUNDER_NEW_NAME = "Thunder"
THUNDER_NEW_SLUG = "royal-enfield-continental-gt-650-2024-thunder"

ALL_VARIANT_IDS = [
    "c4ec35dd-1590-46af-8ed7-e897125c98e5",  # Bullet 350
    "d4afbc84-fd93-4216-a972-a388686394be",  # Classic 350
    GT_STANDARD_VAR_ID,                      # Continental GT 650
    THUNDER_VAR_ID,                          # Continental GT 650 Thunder
    "a87dd9ec-9a45-4445-9bca-b674ef3eb690",  # HNTR 350
]


def _ensure(condition: bool, message: str) -> None:
    if not condition:
        raise CommandError(f"Precondition/verification failed: {message}")


def _assert_no_reverse_references(instance, *, exclude_accessors: set[str] | None = None) -> None:
    """
    Inspect all reverse foreign-key and one-to-one relationships on `instance`.
    Raises CommandError if any unexpected related record exists.
    """
    excluded = exclude_accessors or set()
    for rel in instance._meta.related_objects:
        accessor = rel.get_accessor_name()
        if accessor in excluded:
            continue
        if rel.one_to_one:
            try:
                related_obj = getattr(instance, accessor)
            except rel.related_model.DoesNotExist:
                related_obj = None
            if related_obj is not None:
                raise CommandError(
                    f"Unexpected {rel.related_model.__name__} reference on "
                    f"{instance.__class__.__name__} ({instance.id}) via '{accessor}'."
                )
        else:
            count = getattr(instance, accessor).count()
            if count > 0:
                raise CommandError(
                    f"Unexpected {count} {rel.related_model.__name__} reference(s) on "
                    f"{instance.__class__.__name__} ({instance.id}) via '{accessor}'."
                )


class Command(BaseCommand):
    help = "Safely clean up the initial 5 API Ninjas Royal Enfield records."

    def add_arguments(self, parser):
        group = parser.add_mutually_exclusive_group(required=True)
        group.add_argument(
            "--dry-run",
            action="store_true",
            help="Validate all preconditions and print planned changes without writing to the database.",
        )
        group.add_argument(
            "--confirm",
            action="store_true",
            help="Execute the cleanup inside transaction.atomic() with full pre/post verification.",
        )

    def _validate_preconditions(self, *, lock: bool = False):
        def _qs(model_cls):
            qs = model_cls.objects
            return qs.select_for_update() if lock else qs

        # Lock and validate Brand
        brand = _qs(Brand).filter(id=BRAND_ID).first()
        _ensure(brand is not None and brand.name == "Royal Enfield", "Brand 'Royal Enfield' not found.")

        # Validate exact initial hierarchy counts for Royal Enfield
        _ensure(Brand.objects.filter(id=BRAND_ID).count() == 1, "Expected 1 Royal Enfield brand.")
        _ensure(
            MotorcycleModel.objects.filter(brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield models before cleanup.",
        )
        _ensure(
            MotorcycleGeneration.objects.filter(model__brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield generations before cleanup.",
        )
        _ensure(
            MotorcycleYear.objects.filter(generation__model__brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield years before cleanup.",
        )
        _ensure(
            MotorcycleVariant.objects.filter(year__generation__model__brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield variants before cleanup.",
        )
        _ensure(
            MotorcycleSpecification.objects.filter(variant__year__generation__model__brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield specifications before cleanup.",
        )

        # Lock and validate all 4 surviving models (including launch_year == 2024)
        surviving_models = {
            str(m.id): m
            for m in _qs(MotorcycleModel).filter(id__in=list(SURVIVING_MODEL_SPECS.keys()), brand=brand)
        }
        _ensure(len(surviving_models) == 4, "Expected all 4 surviving models to exist.")
        for model_id, expected_name in SURVIVING_MODEL_SPECS.items():
            m = surviving_models.get(model_id)
            _ensure(m is not None and m.name == expected_name, f"Expected model {expected_name} ({model_id}).")
            _ensure(
                m.launch_year == 2024,
                f"Expected model {expected_name} ({model_id}) launch_year=2024, got {m.launch_year!r}.",
            )

        gt_model = surviving_models[GT_MODEL_ID]
        gt_gen = _qs(MotorcycleGeneration).filter(id=GT_GEN_ID, model=gt_model).first()
        _ensure(gt_gen is not None and gt_gen.code == "GEN1", "Expected Continental GT 650 generation GEN1.")

        gt_year = _qs(MotorcycleYear).filter(id=GT_YEAR_ID, generation=gt_gen, year=2024).first()
        _ensure(gt_year is not None, "Expected Continental GT 650 2024 year.")

        # Lock and validate duplicate Thunder hierarchy
        dup_model = _qs(MotorcycleModel).filter(id=DUP_MODEL_ID, brand=brand).first()
        _ensure(
            dup_model is not None and dup_model.name == "Continental GT 650 Thunder",
            "Expected duplicate model 'Continental GT 650 Thunder'.",
        )
        dup_gen = _qs(MotorcycleGeneration).filter(id=DUP_GEN_ID, model=dup_model).first()
        _ensure(dup_gen is not None and dup_gen.code == "GEN-648CC", "Expected duplicate generation GEN-648CC.")
        dup_year = _qs(MotorcycleYear).filter(id=DUP_YEAR_ID, generation=dup_gen, year=2024).first()
        _ensure(dup_year is not None, "Expected duplicate year 2024 on Thunder.")

        # Lock and validate all 5 variants and all 5 specifications separately (no outer-join lock issues)
        variants = list(_qs(MotorcycleVariant).filter(id__in=ALL_VARIANT_IDS))
        _ensure(len(variants) == 5, "Expected all 5 target variants to exist.")
        variants_by_id = {str(v.id): v for v in variants}

        specs = list(_qs(MotorcycleSpecification).filter(variant_id__in=ALL_VARIANT_IDS))
        _ensure(len(specs) == 5, "Expected all 5 target specifications to exist.")
        specs_by_variant_id = {str(s.variant_id): s for s in specs}

        standard_var = variants_by_id[GT_STANDARD_VAR_ID]
        _ensure(
            standard_var.year_id == gt_year.id and standard_var.name == "Standard",
            "Expected Continental GT 650 Standard variant on gt_year.",
        )

        thunder_var = variants_by_id[THUNDER_VAR_ID]
        _ensure(
            thunder_var.year_id == dup_year.id and thunder_var.name == "Standard",
            "Expected Thunder variant currently named 'Standard' on dup_year.",
        )

        # Uniqueness constraints on target Continental GT 650 2024 year
        _ensure(
            not MotorcycleVariant.objects.filter(year=gt_year, name=THUNDER_NEW_NAME).exists(),
            "Target variant 'Thunder' already exists on Continental GT 650 (2024).",
        )
        _ensure(
            not MotorcycleVariant.objects.filter(slug=THUNDER_NEW_SLUG).exists(),
            f"Target slug '{THUNDER_NEW_SLUG}' already exists.",
        )

        # Ensure no unexpected reverse references on Thunder variant or duplicate hierarchy
        _assert_no_reverse_references(thunder_var, exclude_accessors={"specification"})
        _ensure(dup_year.variants.count() == 1, "Duplicate Thunder year has unexpected extra variants.")
        _ensure(dup_gen.years.count() == 1, "Duplicate Thunder generation has unexpected extra years.")
        _ensure(dup_model.generations.count() == 1, "Duplicate Thunder model has unexpected extra generations.")

        # Validate exact pre-cleanup field values on all 5 variants and specifications
        for v in variants:
            _ensure(v.verification_status == "UNVERIFIED", f"Variant {v.id} is not UNVERIFIED.")
            _ensure(
                v.transmission == "Chain  (final drive)",
                f"Variant {v.id} expected transmission 'Chain  (final drive)', got {v.transmission!r}.",
            )
            _ensure(bool(v.raw_api_payload), f"Variant {v.id} missing raw_api_payload.")
            _ensure(bool(v.payload_hash), f"Variant {v.id} missing payload_hash.")
            _ensure(v.data_source_id is not None, f"Variant {v.id} missing data_source.")

            spec = specs_by_variant_id.get(str(v.id))
            _ensure(spec is not None, f"Variant {v.id} missing specification.")
            _ensure(
                spec.abs_type is None,
                f"Specification for variant {v.id} expected abs_type=None, got {spec.abs_type!r}.",
            )

            raw = v.raw_api_payload
            brake_text = f"{raw.get('front_brakes') or ''} {raw.get('rear_brakes') or ''}"
            _ensure(
                bool(re.search(r"\babs\b", brake_text, re.IGNORECASE)),
                f"Variant {v.id} raw payload does not explicitly mention ABS.",
            )

        return {
            "gt_gen": gt_gen,
            "gt_year": gt_year,
            "dup_model": dup_model,
            "dup_gen": dup_gen,
            "dup_year": dup_year,
            "standard_var": standard_var,
            "thunder_var": thunder_var,
            "variants": variants,
        }

    def _verify_post_state(self, snapshot: dict):
        _ensure(Brand.objects.filter(id=BRAND_ID).count() == 1, "Brand count check failed.")
        _ensure(
            MotorcycleModel.objects.filter(brand_id=BRAND_ID).count() == 4,
            "Expected exactly 4 surviving Royal Enfield models.",
        )
        _ensure(
            MotorcycleGeneration.objects.filter(model__brand_id=BRAND_ID).count() == 4,
            "Expected exactly 4 Royal Enfield generations after cleanup.",
        )
        _ensure(
            MotorcycleYear.objects.filter(generation__model__brand_id=BRAND_ID).count() == 4,
            "Expected exactly 4 Royal Enfield years after cleanup.",
        )
        _ensure(
            MotorcycleVariant.objects.filter(year__generation__model__brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield variants after cleanup.",
        )
        _ensure(
            MotorcycleSpecification.objects.filter(variant__year__generation__model__brand_id=BRAND_ID).count() == 5,
            "Expected exactly 5 Royal Enfield specifications after cleanup.",
        )
        _ensure(
            not MotorcycleModel.objects.filter(id=DUP_MODEL_ID).exists(),
            "Duplicate Thunder model still exists.",
        )
        _ensure(
            not MotorcycleGeneration.objects.filter(id=DUP_GEN_ID).exists(),
            "Duplicate Thunder generation still exists.",
        )
        _ensure(
            not MotorcycleYear.objects.filter(id=DUP_YEAR_ID).exists(),
            "Duplicate Thunder year still exists.",
        )

        # Confirm Continental GT 650 generation UUID, name, code, slug unchanged
        gt_gen = MotorcycleGeneration.objects.get(id=GT_GEN_ID)
        _ensure(str(gt_gen.id) == snapshot["gt_gen"]["id"], "Continental GT 650 generation UUID changed.")
        _ensure(gt_gen.name == snapshot["gt_gen"]["name"], "Continental GT 650 generation name changed.")
        _ensure(gt_gen.code == snapshot["gt_gen"]["code"], "Continental GT 650 generation code changed.")
        _ensure(gt_gen.slug == snapshot["gt_gen"]["slug"], "Continental GT 650 generation slug changed.")

        # Confirm Continental GT 650 2024 year UUID and year value unchanged
        gt_year = MotorcycleYear.objects.get(id=GT_YEAR_ID)
        _ensure(str(gt_year.id) == snapshot["gt_year"]["id"], "Continental GT 650 year UUID changed.")
        _ensure(gt_year.year == snapshot["gt_year"]["year"], "Continental GT 650 year value changed.")

        # Confirm final Continental GT 650 2024 variants are exactly Standard and Thunder
        gt_variants = list(
            MotorcycleVariant.objects.filter(year_id=GT_YEAR_ID).order_by("name").values_list("name", flat=True)
        )
        _ensure(
            gt_variants == ["Standard", "Thunder"],
            f"Unexpected Continental GT 650 (2024) variants: {gt_variants}",
        )

        # Confirm Standard variant UUID, name, slug, raw_api_payload, payload_hash unchanged
        std_var = MotorcycleVariant.objects.get(id=GT_STANDARD_VAR_ID)
        _ensure(str(std_var.id) == snapshot["standard_var"]["id"], "Standard variant UUID changed.")
        _ensure(std_var.name == snapshot["standard_var"]["name"], "Standard variant name changed.")
        _ensure(std_var.slug == snapshot["standard_var"]["slug"], "Standard variant slug changed.")
        _ensure(
            std_var.raw_api_payload == snapshot["standard_var"]["raw_api_payload"],
            "Standard variant raw_api_payload changed.",
        )
        _ensure(
            std_var.payload_hash == snapshot["standard_var"]["payload_hash"],
            "Standard variant payload_hash changed.",
        )

        # Confirm Thunder variant retains original UUID, DataSource, raw_api_payload, payload_hash
        thunder_var = MotorcycleVariant.objects.get(id=THUNDER_VAR_ID)
        _ensure(str(thunder_var.id) == snapshot["thunder_var"]["id"], "Thunder variant UUID changed.")
        _ensure(
            thunder_var.data_source_id == snapshot["thunder_var"]["data_source_id"],
            "Thunder variant DataSource changed.",
        )
        _ensure(
            thunder_var.raw_api_payload == snapshot["thunder_var"]["raw_api_payload"],
            "Thunder variant raw_api_payload changed.",
        )
        _ensure(
            thunder_var.payload_hash == snapshot["thunder_var"]["payload_hash"],
            "Thunder variant payload_hash changed.",
        )
        _ensure(str(thunder_var.year_id) == GT_YEAR_ID, "Thunder variant not attached to Continental GT 650 2024.")
        _ensure(thunder_var.name == THUNDER_NEW_NAME, "Thunder variant name mismatch.")
        _ensure(thunder_var.slug == THUNDER_NEW_SLUG, "Thunder variant slug mismatch.")

        for model_id in SURVIVING_MODEL_SPECS:
            m = MotorcycleModel.objects.get(id=model_id)
            _ensure(m.launch_year is None, f"Model {m.id} launch_year is not NULL.")

        for v in MotorcycleVariant.objects.filter(id__in=ALL_VARIANT_IDS).select_related("specification"):
            _ensure(v.verification_status == "UNVERIFIED", f"Variant {v.id} verification_status changed.")
            _ensure(v.transmission == "Chain (final drive)", f"Variant {v.id} transmission mismatch.")
            _ensure(v.specification.abs_type == "ABS", f"Variant {v.id} abs_type mismatch.")
            orig_payload, orig_hash = snapshot["payloads"][str(v.id)]
            _ensure(v.raw_api_payload == orig_payload, f"Variant {v.id} raw_api_payload was altered.")
            _ensure(v.payload_hash == orig_hash, f"Variant {v.id} payload_hash was altered.")

    def handle(self, *args, **options):
        dry_run = options["dry_run"]

        if dry_run:
            state = self._validate_preconditions(lock=False)
            self.stdout.write(self.style.SUCCESS("=== DRY RUN: All preconditions passed (0 DB writes) ==="))
            self.stdout.write(
                f"1. Move variant {state['thunder_var'].id} -> year {state['gt_year'].id} "
                f"as '{THUNDER_NEW_NAME}' ({THUNDER_NEW_SLUG})"
            )
            self.stdout.write(
                f"2. Delete empty duplicate Year {DUP_YEAR_ID}, Generation {DUP_GEN_ID}, Model {DUP_MODEL_ID}"
            )
            self.stdout.write("3. Keep Continental GT 650 generation GEN1 unchanged")
            self.stdout.write("4. Set launch_year=NULL on 4 surviving models")
            self.stdout.write(
                "5. Set abs_type='ABS' on 5 specifications and transmission='Chain (final drive)' on 5 variants"
            )
            return

        with transaction.atomic():
            state = self._validate_preconditions(lock=True)
            gt_gen = state["gt_gen"]
            gt_year = state["gt_year"]
            standard_var = state["standard_var"]
            thunder_var = state["thunder_var"]

            snapshot = {
                "gt_gen": {
                    "id": str(gt_gen.id),
                    "name": gt_gen.name,
                    "code": gt_gen.code,
                    "slug": gt_gen.slug,
                },
                "gt_year": {
                    "id": str(gt_year.id),
                    "year": gt_year.year,
                },
                "standard_var": {
                    "id": str(standard_var.id),
                    "name": standard_var.name,
                    "slug": standard_var.slug,
                    "raw_api_payload": standard_var.raw_api_payload,
                    "payload_hash": standard_var.payload_hash,
                },
                "thunder_var": {
                    "id": str(thunder_var.id),
                    "data_source_id": thunder_var.data_source_id,
                    "raw_api_payload": thunder_var.raw_api_payload,
                    "payload_hash": thunder_var.payload_hash,
                },
                "payloads": {
                    str(v.id): (v.raw_api_payload, v.payload_hash)
                    for v in state["variants"]
                },
            }

            thunder_var.year = gt_year
            thunder_var.name = THUNDER_NEW_NAME
            thunder_var.slug = THUNDER_NEW_SLUG
            thunder_var.save(update_fields=["year", "name", "slug", "updated_at"])

            dup_year = state["dup_year"]
            _assert_no_reverse_references(dup_year)
            dup_year.delete()

            dup_gen = state["dup_gen"]
            _assert_no_reverse_references(dup_gen)
            dup_gen.delete()

            dup_model = state["dup_model"]
            _assert_no_reverse_references(dup_model)
            dup_model.delete()

            MotorcycleModel.objects.filter(id__in=list(SURVIVING_MODEL_SPECS.keys())).update(
                launch_year=None
            )
            MotorcycleVariant.objects.filter(id__in=ALL_VARIANT_IDS).update(
                transmission="Chain (final drive)"
            )
            MotorcycleSpecification.objects.filter(variant_id__in=ALL_VARIANT_IDS).update(
                abs_type="ABS"
            )

            self._verify_post_state(snapshot)

        self.stdout.write(self.style.SUCCESS("=== CLEANUP COMPLETE: All post-update checks passed ==="))
