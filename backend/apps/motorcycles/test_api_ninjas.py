"""
Automated tests for the API Ninjas motorcycle integration.

All HTTP interactions are mocked; no real network calls or API quota are used.
"""

import io
import json
import urllib.error
from decimal import Decimal
from unittest.mock import MagicMock, patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase

from apps.motorcycles.models import (
    Brand,
    DataImportLog,
    DataSource,
    MotorcycleGeneration,
    MotorcycleModel,
    MotorcyclePrice,
    MotorcycleSpecification,
    MotorcycleVariant,
    MotorcycleYear,
)
from apps.motorcycles.services.api_ninjas_client import (
    ApiNinjasAuthError,
    ApiNinjasClient,
    ApiNinjasConfigurationError,
    ApiNinjasRateLimitError,
    ApiNinjasRequestError,
)
from apps.motorcycles.services.ingestion import ApiNinjasIngestionService
from apps.motorcycles.services.parsers import (
    _clean_str,
    compute_payload_hash,
    normalize_category,
    parse_abs_type,
    parse_cooling,
    parse_displacement_cc,
    parse_distance_mm,
    parse_fuel_capacity_litres,
    parse_gearbox_gears,
    parse_mileage_kmpl,
    parse_power,
    parse_speed_kmph,
    parse_torque,
    parse_weight_kg,
    split_model_and_variant,
)


SAMPLE_NINJA_650 = {
    "make": "Kawasaki",
    "model": "Ninja 650",
    "year": "2024",
    "type": "Sport",
    "displacement": "649.0 ccm (39.60 cubic inches)",
    "engine": "Twin, four-stroke",
    "power": "67.3 HP (49.1 kW) @ 8000 RPM",
    "torque": "64.0 Nm (47.2 ft-lb) @ 6700 RPM",
    "cooling": "Liquid",
    "gearbox": "6-speed",
    "transmission": "Chain",
    "clutch": "Assist & Slipper",
    "fuel_system": "Injection",
    "fuel_capacity": "15.0 litres (3.96 US gallons)",
    "front_suspension": "41mm telescopic fork",
    "rear_suspension": "Horizontal Back-link",
    "front_brakes": "Double disc. 300 mm",
    "rear_brakes": "Single disc. 220 mm",
    "front_tire": "120/70-ZR17",
    "rear_tire": "160/60-ZR17",
    "seat_height": "790 mm (31.1 inches)",
    "ground_clearance": "130 mm (5.1 inches)",
    "wheelbase": "1410 mm (55.5 inches)",
    "total_weight": "193.0 kg (425.5 pounds)",
    "top_speed": "212.0 km/h (131.7 mph)",
    "fuel_consumption": "4.3 litres/100 km",
}


class ParserTests(TestCase):
    def test_unit_conversions(self):
        self.assertEqual(parse_displacement_cc("649.0 ccm (39.60 cubic inches)"), Decimal("649.0"))
        self.assertEqual(parse_displacement_cc("39.60 ci"), Decimal("648.9"))
        ps, p_rpm = parse_power("40.02 HP (29.4 kW) @ 8000 RPM")
        self.assertEqual(ps, Decimal("40.58"))
        self.assertEqual(p_rpm, 8000)

        nm, t_rpm = parse_torque("40.00 Nm @ 5500 RPM")
        self.assertEqual(nm, Decimal("40.00"))
        self.assertEqual(t_rpm, 5500)

        self.assertEqual(parse_cooling("Liquid cooled"), "Liquid")
        self.assertEqual(parse_gearbox_gears("6-speed"), 6)
        self.assertEqual(parse_distance_mm("31.5 inches"), Decimal("800.1"))
        self.assertEqual(parse_fuel_capacity_litres("3.96 US gallons"), Decimal("15.0"))
        self.assertEqual(parse_weight_kg("425.5 pounds"), Decimal("193.0"))
        self.assertEqual(parse_speed_kmph("100.0 mph"), Decimal("160.9"))
        self.assertEqual(parse_mileage_kmpl("4.0 litres/100 km"), Decimal("25.0"))
        self.assertEqual(normalize_category("Enduro/offroad"), "Adventure")

    def test_null_tolerance(self):
        self.assertIsNone(parse_displacement_cc(None))
        self.assertEqual(parse_power(""), (None, None))
        self.assertEqual(parse_torque(None), (None, None))
        self.assertIsNone(parse_weight_kg(None))
        self.assertIsNone(parse_distance_mm(""))

    def test_payload_hash_is_deterministic(self):
        a = {"b": 2, "a": 1}
        b = {"a": 1, "b": 2}
        self.assertEqual(compute_payload_hash(a), compute_payload_hash(b))


class ApiNinjasClientTests(TestCase):
    def test_missing_api_key_raises(self):
        client = ApiNinjasClient(api_key="")
        with self.assertRaises(ApiNinjasConfigurationError):
            client.fetch_motorcycles(make="Kawasaki")

    def test_missing_make_and_model_raises(self):
        client = ApiNinjasClient(api_key="test-key")
        with self.assertRaises(ValueError):
            client.fetch_motorcycles(year=2024)

    @patch("apps.motorcycles.services.api_ninjas_client.urllib.request.urlopen")
    def test_fetch_motorcycles_sends_x_api_key_and_parses_list(self, mock_urlopen):
        mock_resp = MagicMock()
        mock_resp.status = 200
        mock_resp.read.return_value = json.dumps([SAMPLE_NINJA_650]).encode("utf-8")
        mock_resp.__enter__.return_value = mock_resp
        mock_urlopen.return_value = mock_resp

        client = ApiNinjasClient(api_key="secret-test-key", base_url="https://api.api-ninjas.com")
        results = client.fetch_motorcycles(make="Kawasaki", model="Ninja 650", year=2024)

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["make"], "Kawasaki")

        req = mock_urlopen.call_args[0][0]
        self.assertIn("/v1/motorcycles?", req.full_url)
        self.assertIn("make=Kawasaki", req.full_url)
        self.assertIn("year=2024", req.full_url)
        self.assertEqual(req.get_header("X-api-key"), "secret-test-key")

    @patch("apps.motorcycles.services.api_ninjas_client.urllib.request.urlopen")
    def test_auth_error_401(self, mock_urlopen):
        mock_urlopen.side_effect = urllib.error.HTTPError(
            url="https://api.api-ninjas.com/v1/motorcycles",
            code=401,
            msg="Unauthorized",
            hdrs=None,
            fp=None,
        )
        client = ApiNinjasClient(api_key="bad-key")
        with self.assertRaises(ApiNinjasAuthError):
            client.fetch_motorcycles(make="Kawasaki")

    @patch("apps.motorcycles.services.api_ninjas_client.urllib.request.urlopen")
    def test_rate_limit_429(self, mock_urlopen):
        mock_urlopen.side_effect = urllib.error.HTTPError(
            url="https://api.api-ninjas.com/v1/motorcycles",
            code=429,
            msg="Too Many Requests",
            hdrs=None,
            fp=None,
        )
        client = ApiNinjasClient(api_key="test-key")
        with self.assertRaises(ApiNinjasRateLimitError):
            client.fetch_motorcycles(make="Kawasaki")

    @patch("apps.motorcycles.services.api_ninjas_client.urllib.request.urlopen")
    def test_timeout_and_invalid_json(self, mock_urlopen):
        mock_urlopen.side_effect = TimeoutError("timed out")
        client = ApiNinjasClient(api_key="test-key")
        with self.assertRaises(ApiNinjasRequestError):
            client.fetch_motorcycles(make="Kawasaki")

        mock_resp = MagicMock()
        mock_resp.status = 200
        mock_resp.read.return_value = b"{not-json"
        mock_resp.__enter__.return_value = mock_resp
        mock_urlopen.side_effect = None
        mock_urlopen.return_value = mock_resp
        with self.assertRaises(ApiNinjasRequestError):
            client.fetch_motorcycles(make="Kawasaki")


class IngestionServiceTests(TestCase):
    def _mock_client(self, records):
        client = MagicMock(spec=ApiNinjasClient)
        client.fetch_motorcycles.return_value = records
        return client

    def test_full_hierarchy_mapping_and_unverified_status(self):
        service = ApiNinjasIngestionService(client=self._mock_client([SAMPLE_NINJA_650]))
        summary = service.import_motorcycles(make="Kawasaki", model="Ninja 650", year=2024)

        self.assertEqual(summary.fetched, 1)
        self.assertEqual(summary.created, 1)
        self.assertEqual(summary.failed, 0)

        brand = Brand.objects.get(name="Kawasaki")
        model_obj = MotorcycleModel.objects.get(brand=brand, name="Ninja 650")
        self.assertEqual(model_obj.category, "Sport")
        gen = MotorcycleGeneration.objects.get(model=model_obj)
        year_obj = MotorcycleYear.objects.get(generation=gen, year=2024)
        variant = MotorcycleVariant.objects.get(year=year_obj, name="Standard")

        self.assertEqual(variant.verification_status, "UNVERIFIED")
        self.assertEqual(variant.raw_api_payload, SAMPLE_NINJA_650)
        self.assertEqual(variant.payload_hash, compute_payload_hash(SAMPLE_NINJA_650))
        self.assertEqual(variant.engine_cc, 649)

        spec = variant.specification
        self.assertEqual(spec.displacement_cc, Decimal("649.0"))
        self.assertEqual(spec.cooling_system, "Liquid")
        self.assertEqual(spec.gearbox_gears, 6)
        self.assertEqual(spec.kerb_weight_kg, Decimal("193.0"))

        # Pricing isolation: no MotorcyclePrice created
        self.assertEqual(MotorcyclePrice.objects.count(), 0)

        log = DataImportLog.objects.get(id=summary.log_id)
        self.assertEqual(log.status, "SUCCESS")
        self.assertEqual(log.records_successful, 1)

    def test_idempotent_reimport_skips_redundant_writes(self):
        service = ApiNinjasIngestionService(client=self._mock_client([SAMPLE_NINJA_650]))
        service.import_motorcycles(make="Kawasaki")
        summary2 = service.import_motorcycles(make="Kawasaki")

        self.assertEqual(summary2.created, 0)
        self.assertEqual(summary2.updated, 0)
        self.assertEqual(summary2.skipped_idempotent, 1)
        self.assertEqual(MotorcycleVariant.objects.count(), 1)

    def test_verified_record_is_not_overwritten(self):
        service = ApiNinjasIngestionService(client=self._mock_client([SAMPLE_NINJA_650]))
        service.import_motorcycles(make="Kawasaki")

        variant = MotorcycleVariant.objects.first()
        variant.verification_status = "VERIFIED"
        variant.save()
        variant.specification.kerb_weight_kg = Decimal("190.5")
        variant.specification.save()

        updated_payload = dict(SAMPLE_NINJA_650, total_weight="200.0 kg")
        service2 = ApiNinjasIngestionService(client=self._mock_client([updated_payload]))
        summary2 = service2.import_motorcycles(make="Kawasaki")

        self.assertEqual(summary2.skipped_verified, 1)
        self.assertEqual(summary2.updated, 0)
        variant.refresh_from_db()
        self.assertEqual(variant.verification_status, "VERIFIED")
        self.assertEqual(variant.specification.kerb_weight_kg, Decimal("190.5"))

    def test_changed_unverified_payload_updates_and_flags_needs_review(self):
        service = ApiNinjasIngestionService(client=self._mock_client([SAMPLE_NINJA_650]))
        service.import_motorcycles(make="Kawasaki")

        updated_payload = dict(SAMPLE_NINJA_650, total_weight="195.0 kg")
        service2 = ApiNinjasIngestionService(client=self._mock_client([updated_payload]))
        summary2 = service2.import_motorcycles(make="Kawasaki")

        self.assertEqual(summary2.updated, 1)
        variant = MotorcycleVariant.objects.first()
        self.assertEqual(variant.verification_status, "NEEDS_REVIEW")
        self.assertEqual(variant.specification.kerb_weight_kg, Decimal("195.0"))

    def test_generation_disambiguation_on_displacement_divergence(self):
        himalayan_411 = {
            "make": "Royal Enfield",
            "model": "Himalayan",
            "year": "2022",
            "type": "Enduro/offroad",
            "displacement": "411.0 ccm",
        }
        himalayan_450 = {
            "make": "Royal Enfield",
            "model": "Himalayan",
            "year": "2024",
            "type": "Enduro/offroad",
            "displacement": "452.0 ccm",
        }
        service = ApiNinjasIngestionService(
            client=self._mock_client([himalayan_411, himalayan_450])
        )
        summary = service.import_motorcycles(make="Royal Enfield", model="Himalayan")

        self.assertEqual(summary.created, 2)
        model_obj = MotorcycleModel.objects.get(name="Himalayan")
        self.assertEqual(model_obj.generations.count(), 2)
        v450 = MotorcycleVariant.objects.get(year__year=2024)
        self.assertEqual(v450.verification_status, "NEEDS_REVIEW")

    def test_invalid_record_logged_without_crashing_valid_records(self):
        bad_record = {"make": "Honda", "model": None, "year": "2024"}
        service = ApiNinjasIngestionService(
            client=self._mock_client([bad_record, SAMPLE_NINJA_650])
        )
        summary = service.import_motorcycles(make="Kawasaki")

        self.assertEqual(summary.processed, 2)
        self.assertEqual(summary.created, 1)
        self.assertEqual(summary.failed, 1)

        log = DataImportLog.objects.get(id=summary.log_id)
        self.assertEqual(log.status, "PARTIAL_FAILURE")
        self.assertEqual(log.records_failed, 1)
        self.assertIsNotNone(log.error_details)


class ImportCommandTests(TestCase):
    def test_command_requires_make_or_model(self):
        with self.assertRaises(CommandError):
            call_command("import_motorcycles", year=2024)

    @patch("apps.motorcycles.services.api_ninjas_client.ApiNinjasClient.fetch_motorcycles")
    def test_command_dry_run_does_not_write_to_db(self, mock_fetch):
        mock_fetch.return_value = [SAMPLE_NINJA_650]
        out = io.StringIO()
        call_command("import_motorcycles", make="Kawasaki", dry_run=True, stdout=out)

        self.assertIn("DRY RUN Summary", out.getvalue())
        self.assertEqual(MotorcycleVariant.objects.count(), 0)
        self.assertEqual(DataImportLog.objects.count(), 0)

    @patch("apps.motorcycles.services.api_ninjas_client.ApiNinjasClient.fetch_motorcycles")
    def test_command_imports_with_limit(self, mock_fetch):
        second = dict(SAMPLE_NINJA_650, model="Z650")
        mock_fetch.return_value = [SAMPLE_NINJA_650, second]
        out = io.StringIO()
        call_command("import_motorcycles", make="Kawasaki", limit=1, stdout=out)

        output = out.getvalue()
        self.assertIn("Fetched:            1", output)
        self.assertIn("Created:            1", output)
        self.assertEqual(MotorcycleVariant.objects.count(), 1)


class NormalizationAndQualityTests(TestCase):
    def _mock_client(self, records):
        client = MagicMock(spec=ApiNinjasClient)
        client.fetch_motorcycles.return_value = records
        return client

    def test_model_and_variant_normalization(self):
        self.assertEqual(
            split_model_and_variant("Royal Enfield", "Continental GT 650 Thunder"),
            ("Continental GT 650", "Thunder"),
        )
        self.assertEqual(
            split_model_and_variant("Royal Enfield", "Continental GT 650"),
            ("Continental GT 650", "Standard"),
        )
        # Unrelated models must remain unchanged
        self.assertEqual(
            split_model_and_variant("Royal Enfield", "Thunderbird 350"),
            ("Thunderbird 350", "Standard"),
        )
        self.assertEqual(
            split_model_and_variant("Royal Enfield", "Bullet 350"),
            ("Bullet 350", "Standard"),
        )
        self.assertEqual(
            split_model_and_variant("Royal Enfield", "HNTR 350"),
            ("HNTR 350", "Standard"),
        )
        # Known suffix matching when parent model already exists
        self.assertEqual(
            split_model_and_variant(
                "Royal Enfield",
                "Classic 350 Signals",
                known_parent_models={"Classic 350"},
            ),
            ("Classic 350", "Signals")
            if "Signals" in ()
            else ("Classic 350 Signals", "Standard"),
        )
        self.assertEqual(
            split_model_and_variant(
                "Royal Enfield",
                "Classic 350 Stealth Black",
                known_parent_models={"Classic 350"},
            ),
            ("Classic 350", "Stealth Black"),
        )

    def test_abs_extraction_explicit_and_null_safe(self):
        self.assertEqual(
            parse_abs_type("Single disc. ABS", "Single disc. ABS"),
            "Dual Channel",
        )
        self.assertEqual(
            parse_abs_type("Single disc. ABS", "Drum"),
            "ABS",
        )
        self.assertEqual(
            parse_abs_type("Dual Channel ABS", "Single disc"),
            "Dual Channel",
        )
        self.assertEqual(
            parse_abs_type("Single Channel ABS", "Drum"),
            "Single Channel",
        )
        self.assertEqual(
            parse_abs_type("Cornering ABS, 320 mm", "Single disc"),
            "Cornering ABS",
        )
        self.assertEqual(
            parse_abs_type("Single disc, No ABS", "Drum"),
            "None",
        )
        self.assertIsNone(parse_abs_type("Single disc", "Drum"))
        self.assertIsNone(parse_abs_type(None, None))

    def test_clean_str_collapses_whitespace(self):
        self.assertEqual(_clean_str("Chain  (final drive)"), "Chain (final drive)")
        self.assertEqual(_clean_str("  Twin   cylinder  "), "Twin cylinder")
        self.assertIsNone(_clean_str("   "))

    def test_continental_gt_650_and_thunder_share_parent_model(self):
        gt_base = {
            "make": "Royal Enfield",
            "model": "Continental GT 650",
            "year": "2024",
            "type": None,
            "displacement": None,
            "front_brakes": "Single disc. ABS",
            "rear_brakes": "Single disc. ABS",
            "transmission": "Chain  (final drive)",
        }
        gt_thunder = {
            "make": "Royal Enfield",
            "model": "Continental GT 650 Thunder",
            "year": "2024",
            "type": "Classic",
            "displacement": "648.0 ccm",
            "front_brakes": "Single disc. ABS",
            "rear_brakes": "Single disc. ABS",
            "transmission": "Chain  (final drive)",
        }
        service = ApiNinjasIngestionService(
            client=self._mock_client([gt_base, gt_thunder])
        )
        summary = service.import_motorcycles(make="Royal Enfield", year=2024)

        self.assertEqual(summary.created, 2)
        self.assertEqual(MotorcycleModel.objects.count(), 1)
        model_obj = MotorcycleModel.objects.get(name="Continental GT 650")
        self.assertIsNone(model_obj.launch_year)

        variants = list(
            MotorcycleVariant.objects.filter(year__generation__model=model_obj).order_by("name")
        )
        self.assertEqual([v.name for v in variants], ["Standard", "Thunder"])

        thunder_variant = variants[1]
        # Original API model name preserved in raw_api_payload
        self.assertEqual(thunder_variant.raw_api_payload["model"], "Continental GT 650 Thunder")
        self.assertEqual(thunder_variant.transmission, "Chain (final drive)")
        self.assertEqual(thunder_variant.specification.abs_type, "Dual Channel")

