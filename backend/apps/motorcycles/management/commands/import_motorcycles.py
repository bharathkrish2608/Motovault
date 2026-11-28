"""
Django management command to import motorcycle records from API Ninjas.

Usage example:
    python manage.py import_motorcycles --make "Royal Enfield" --year 2024 --limit 5
"""

from django.core.management.base import BaseCommand, CommandError

from apps.motorcycles.services.api_ninjas_client import ApiNinjasError
from apps.motorcycles.services.ingestion import ApiNinjasIngestionService


class Command(BaseCommand):
    help = "Import motorcycle catalogue records from API Ninjas (/v1/motorcycles)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--make",
            type=str,
            help="Manufacturer/brand name filter (e.g. 'Royal Enfield', 'Kawasaki').",
        )
        parser.add_argument(
            "--model",
            type=str,
            help="Motorcycle model filter (e.g. 'Himalayan', 'Ninja 650').",
        )
        parser.add_argument(
            "--year",
            type=int,
            help="Optional model year filter (YYYY).",
        )
        parser.add_argument(
            "--offset",
            type=int,
            help="Optional pagination offset for API Ninjas results.",
        )
        parser.add_argument(
            "--limit",
            type=int,
            help="Maximum number of returned records to process in this run.",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Fetch and validate records without writing to the database.",
        )

    def handle(self, *args, **options):
        make = options.get("make")
        model = options.get("model")
        year = options.get("year")
        offset = options.get("offset")
        limit = options.get("limit")
        dry_run = options.get("dry_run", False)

        if not make and not model:
            raise CommandError(
                "You must provide at least --make or --model (required by API Ninjas)."
            )

        if limit is not None and limit < 0:
            raise CommandError("--limit must be a non-negative integer.")

        service = ApiNinjasIngestionService()

        try:
            summary = service.import_motorcycles(
                make=make,
                model=model,
                year=year,
                offset=offset,
                limit=limit,
                dry_run=dry_run,
            )
        except ApiNinjasError as exc:
            raise CommandError(f"API Ninjas error: {exc}") from exc

        mode_label = "DRY RUN" if summary.dry_run else "IMPORT"
        self.stdout.write(self.style.SUCCESS(f"=== API Ninjas {mode_label} Summary ==="))
        self.stdout.write(f"Fetched:            {summary.fetched}")
        self.stdout.write(f"Processed:          {summary.processed}")
        self.stdout.write(f"Created:            {summary.created}")
        self.stdout.write(f"Updated:            {summary.updated}")
        self.stdout.write(f"Skipped (same):     {summary.skipped_idempotent}")
        self.stdout.write(f"Skipped (verified): {summary.skipped_verified}")
        self.stdout.write(f"Failed:             {summary.failed}")
        if summary.log_id:
            self.stdout.write(f"Import Log ID:      {summary.log_id}")
        if summary.errors:
            self.stdout.write(self.style.WARNING("Errors:"))
            for err in summary.errors:
                self.stdout.write(f"  - {err}")
