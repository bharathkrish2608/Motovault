# MotoVault Backend

Django 5.2 + Django REST Framework + PostgreSQL backend for MotoVault.

## Project Structure

```text
backend/
├── manage.py
├── config/
│   ├── settings.py
│   └── urls.py
└── apps/
    ├── __init__.py
    ├── accounts/
    └── motorcycles/
        ├── models.py
        ├── serializers.py
        ├── views.py
        ├── urls.py
        ├── tests.py
        ├── test_api.py
        ├── test_api_ninjas.py
        ├── services/
        │   ├── api_ninjas_client.py
        │   ├── parsers.py
        │   └── ingestion.py
        └── management/
            └── commands/
                └── import_motorcycles.py
```

## Public Catalogue API (`/api/v1/`)

See [`../docs/API_REFERENCE.md`](../docs/API_REFERENCE.md) for full endpoint documentation, query parameters, pagination, and comparison examples.

## API Ninjas Integration

- **Endpoint:** `GET https://api.api-ninjas.com/v1/motorcycles`
- **Authentication:** `X-Api-Key` header loaded from `API_NINJAS_KEY` in `backend/.env` (never committed or exposed).
- **Hierarchy Mapping:** `Brand` → `MotorcycleModel` → `MotorcycleGeneration` → `MotorcycleYear` → `MotorcycleVariant` + `MotorcycleSpecification`.
- **Idempotency & Verification:**
  - Stores raw JSON in `MotorcycleVariant.raw_api_payload` and SHA-256 checksum in `payload_hash`.
  - Newly imported records start as `UNVERIFIED` (or `NEEDS_REVIEW` if generation displacement diverges by `> 15cc`).
  - Manually `VERIFIED` records are never overwritten by API Ninjas imports.
  - Indian pricing (`MotorcyclePrice`) is kept strictly separate and is never generated from API Ninjas data.

### Running the Import Command

Always start with `--dry-run` or `--limit` to avoid consuming unnecessary quota:

```powershell
cd backend
.\venv\Scripts\python.exe .\manage.py import_motorcycles --make "Royal Enfield" --year 2024 --limit 5 --dry-run
```

To perform an actual import:

```powershell
.\venv\Scripts\python.exe .\manage.py import_motorcycles --make "Royal Enfield" --year 2024 --limit 5
```

Supported flags: `--make`, `--model` (at least one required), `--year`, `--offset`, `--limit`, `--dry-run`.

## Running Checks & Tests

```powershell
cd backend
.\venv\Scripts\python.exe .\manage.py check
.\venv\Scripts\python.exe .\manage.py test --verbosity=2
```
