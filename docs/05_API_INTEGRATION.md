# 05 — API Integration & External Data Strategy

## 1. Document Purpose & Current Evaluation Status
This document establishes the production-grade data ingestion architecture, transformation pipelines, and data governance policies for external motorcycle specification APIs, with primary focus on the **API Ninjas Motorcycle API**.

> [!NOTE]
> **Implementation Status**:
> The synchronous **API Ninjas `/v1/motorcycles` client, unit-standardization parsers, idempotent ingestion service, and `import_motorcycles` management command** are implemented in `backend/apps/motorcycles/services/` and `backend/apps/motorcycles/management/commands/import_motorcycles.py`.
> Celery background scheduling remains planned for a future milestone.
> The public REST API serves only local PostgreSQL catalogue data; it never calls API Ninjas during user requests.

---

## 2. API Ninjas Ingestion Architecture

```
┌────────────────────────┐
│  API Ninjas REST API   │
└───────────┬────────────┘
            │ HTTPS (Bearer Auth via ENV)
            ▼
┌────────────────────────┐
│  Celery Ingestion Task │
│  (Rate Limit: 5 req/s) │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────┐
│ Pydantic Validation &  │
│ Unit Standardization   │
└───────────┬────────────┘
            │
            ├──────────────────────────┐
            ▼                          ▼
┌────────────────────────┐ ┌────────────────────────┐
│ Generation Classifier  │ │ Hash & Deduplication   │
│ (Displacement / Years) │ │ (SHA-256 Check)        │
└───────────┬────────────┘ └───────────┬────────────┘
            │                          │
            └───────────┬──────────────┘
                        │ Idempotent Upsert
                        ▼
┌───────────────────────────────────────────────────┐
│               PostgreSQL 18.7 Tables              │
│                                                   │
│   • MotorcycleModel                               │
│   • MotorcycleGeneration                          │
│   • MotorcycleYear                                │
│   • MotorcycleVariant (stores raw_api_payload)    │
│   • MotorcycleSpecification (normalized metrics)  │
│   • DataImportLog (audit trail)                   │
└───────────────────────────────────────────────────┘
```

---

## 3. Data Field Transformation & Mapping Specification

API Ninjas delivers motorcycle data in semi-structured JSON strings. The table below details the exact parsing, conversion, and database assignment rules:

| API Ninjas JSON Field | Target Table | Target Column | Data Type | Parsing & Normalization Logic |
| :--- | :--- | :--- | :--- | :--- |
| `make` | `Brand` | `name` | `VARCHAR(100)` | Trimmed, title-cased. Matches existing brand by slug or creates new unverified brand. |
| `model` | `MotorcycleModel` | `name` | `VARCHAR(100)` | Strips generational suffix (e.g., "Himalayan 450" $\rightarrow$ Model: "Himalayan"). |
| `year` | `MotorcycleYear` | `model_year` | `SMALLINT` | Cast to 4-digit integer ($1970–2030$). |
| `type` | `MotorcycleModel` | `category` | `VARCHAR(30)` | Normalizes: `Sport` $\rightarrow$ `Sport`, `Enduro/offroad` $\rightarrow$ `Adventure`, `Custom/cruiser` $\rightarrow$ `Cruiser`, `Naked bike` $\rightarrow$ `Naked`. |
| `displacement` | `MotorcycleSpecification` | `displacement_cc` | `NUMERIC(6, 1)` | Extracts float. If upstream specifies `ci` (cubic inches), convert: $\text{cc} = \text{ci} \times 16.387$. |
| `engine` | `MotorcycleSpecification` | `engine_type` | `VARCHAR(150)` | Stored as sanitized text description. |
| `power` | `MotorcycleSpecification` | `max_power_ps` & `max_power_rpm` | `NUMERIC(5, 2)` & `INTEGER` | Regex pattern: `([0-9.]+)\s*(?:HP|hp|kW|PS).*(?:@|at)\s*([0-9,]+)\s*RPM`. Converts $\text{kW} \times 1.35962 = \text{PS}$, $\text{HP} \times 1.01387 = \text{PS}$. |
| `torque` | `MotorcycleSpecification` | `max_torque_nm` & `max_torque_rpm` | `NUMERIC(5, 2)` & `INTEGER` | Regex pattern: `([0-9.]+)\s*(?:Nm|ft-lb|kgf-m).*(?:@|at)\s*([0-9,]+)\s*RPM`. Converts $\text{lb-ft} \times 1.35582 = \text{Nm}$, $\text{kg-m} \times 9.80665 = \text{Nm}$. |
| `cooling` | `MotorcycleSpecification` | `cooling_system` | `VARCHAR(50)` | Categorizes into: `Liquid`, `Air`, `Oil`, or `Air/Oil`. |
| `gearbox` | `MotorcycleSpecification` | `gearbox_gears` | `SMALLINT` | Extracts integer from string (e.g., `"6-speed"` $\rightarrow 6$). |
| `seat_height` | `MotorcycleSpecification` | `seat_height_mm` | `NUMERIC(5, 1)` | Extracts value. If in inches: $\text{mm} = \text{in} \times 25.4$. |
| `ground_clearance` | `MotorcycleSpecification` | `ground_clearance_mm` | `NUMERIC(5, 1)` | Extracts value. Standardized to millimetres. |
| `wheelbase` | `MotorcycleSpecification` | `wheelbase_mm` | `NUMERIC(6, 1)` | Standardized to millimetres. |
| `fuel_capacity` | `MotorcycleSpecification` | `fuel_capacity_litres` | `NUMERIC(4, 1)` | Extracts value. If in gallons: $\text{L} = \text{gal} \times 3.78541$. |
| `total_weight` | `MotorcycleSpecification` | `kerb_weight_kg` | `NUMERIC(5, 1)` | Extracts value. If in pounds: $\text{kg} = \text{lbs} \times 0.453592$. |
| `top_speed` | `MotorcycleSpecification` | `top_speed_kmph` | `NUMERIC(5, 1)` | Extracts value. If in mph: $\text{km/h} = \text{mph} \times 1.60934$. |
| `fuel_consumption`| `MotorcycleSpecification` | `claimed_mileage_kmpl` | `NUMERIC(4, 1)` | Converts $\text{L}/100\text{km}$ to $\text{km/l}$ via: $\text{km/l} = 100 / \text{L}_{100\text{km}}$. Converts $\text{US MPG} \times 0.425144 = \text{km/l}$. |

---

## 4. Key Engineering Ingestion Algorithms

### 4.1. Unit Standardization Formulae
All mechanical specs must be converted to scalar metrics in standard units:

$$\text{Power (PS)} = \begin{cases} \text{kW} \times 1.35962 \\ \text{HP} \times 1.01387 \\ \text{PS} \end{cases}$$

$$\text{Torque (Nm)} = \begin{cases} \text{lb-ft} \times 1.35582 \\ \text{kg-m} \times 9.80665 \\ \text{Nm} \end{cases}$$

$$\text{Weight (kg)} = \text{lbs} \times 0.453592$$

$$\text{Dimensions (mm)} = \text{inches} \times 25.4$$

$$\text{Volume (L)} = \text{US Gallons} \times 3.78541$$

### 4.2. Generation Disambiguation Algorithm
API Ninjas does not provide platform generation metadata. For instance, both the air-cooled **Himalayan 411** and liquid-cooled **Himalayan 450** arrive with `model: "Himalayan"`.

```python
def resolve_motorcycle_generation(model: MotorcycleModel, raw_spec: dict) -> MotorcycleGeneration:
    """
    Disambiguates motorcycle generations based on swept displacement
    and production year thresholds.
    """
    displacement = extract_displacement(raw_spec.get('displacement'))
    model_year = int(raw_spec.get('year', 0))
    
    # 1. Query existing generations under this model
    generations = model.generations.all()
    for gen in generations:
        # Check year bounds
        year_match = gen.production_start_year <= model_year and (
            gen.production_end_year is None or model_year <= gen.production_end_year
        )
        if year_match:
            # Check displacement tolerance (within 15cc)
            gen_spec = gen.years.first().variants.first().specification
            if gen_spec and abs(float(gen_spec.displacement_cc) - displacement) <= 15.0:
                return gen
                
    # 2. No matching generation found: Flag for editorial classification
    new_gen = MotorcycleGeneration.objects.create(
        model=model,
        generation_name=f"{model.name} ({int(displacement)}cc Platform)",
        production_start_year=model_year,
        is_current=True
    )
    return new_gen
```

### 4.3. Deduplication & Idempotent Upsert Strategy
1. **Payload Canonicalization**:
   - Keys in the raw JSON payload are alphabetically sorted.
   - Whitespace is stripped.
2. **Cryptographic Checksum**:
   $$\text{payload\_hash} = \text{SHA256}(\text{canonical\_payload})$$
3. **Upsert Pipeline**:
   ```python
   variant, created = MotorcycleVariant.objects.get_or_create(
       year=motorcycle_year,
       variant_name=parsed_trim_name,
       defaults={
           'data_source': api_ninjas_source,
           'verification_status': 'UNVERIFIED',
           'raw_api_payload': raw_json_payload,
           'payload_hash': computed_hash,
           'last_synced_at': timezone.now()
       }
   )
   
   if not created and variant.payload_hash != computed_hash:
       # Update fields, update raw payload and flag for review
       variant.raw_api_payload = raw_json_payload
       variant.payload_hash = computed_hash
       variant.last_synced_at = timezone.now()
       variant.verification_status = 'NEEDS_REVIEW'
       variant.save(update_fields=['raw_api_payload', 'payload_hash', 'last_synced_at', 'verification_status'])
       update_specifications(variant, raw_json_payload)
   ```

---

## 5. Provenance, Verification & Audit Lifecycle

Every record in the catalog maintains continuous auditability:

```mermaid
stateDiagram-v2
    [*] --> UNVERIFIED: Ingested from API Ninjas
    UNVERIFIED --> NEEDS_REVIEW: Schema conflict or generation divergence
    UNVERIFIED --> VERIFIED: Cross-checked against OEM manual
    NEEDS_REVIEW --> VERIFIED: Manually confirmed in Django Admin
    VERIFIED --> NEEDS_REVIEW: Upstream API delivers modified hash
```

- **`UNVERIFIED`**: Raw import from API Ninjas with automatic unit standardization applied.
- **`NEEDS_REVIEW`**: Flagged when:
  1. A duplicate model name possesses a displacement variance $>15\text{ cc}$.
  2. Power or torque values exceed physical tolerances ($>250\text{ PS}$ or $>200\text{ Nm}$).
  3. Upstream API response changes after human verification.
- **`VERIFIED`**: Manually audited by editorial staff or cross-verified against official ARAI compliance filings and OEM workshop service manuals.

---

## 6. Indian Pricing Separation Strategy

> [!CAUTION]
> **API Ninjas Pricing Void**:
> API Ninjas does **NOT** provide Indian market ex-showroom or on-road pricing figures.
> Under no circumstances will the ingestion worker attempt to fabricate or approximate Indian Rupee prices from foreign MSRP listings.

- **Storage Entity**: `MotorcyclePrice` table.
- **Sourcing Strategy**:
  1. Dealer circular bulletins and manufacturer press releases.
  2. Scheduled scraping of state transport department (RTO) notification portals.
  3. Manual editorial entry via Django Admin for launch-day price revisions.
- **Price History**: Each revision creates a new row with `effective_date`, retaining historical price curves over time.

---

## 7. Security & API Credential Governance

- **Zero DB Storage**: API keys, bearer tokens, and secrets will never be stored in database tables or committed to Git repositories.
- **Environment Management**: Keys are injected via environment variables (`API_NINJAS_KEY`) and managed using Docker secrets or AWS Secrets Manager.
- **Client Shielding**: Client-side React applications never communicate directly with API Ninjas. All external API operations run strictly in server-side management commands or worker tasks.

---

## 8. Normalization Rules & Known Upstream Limitations

Implemented in `backend/apps/motorcycles/services/parsers.py` and `ingestion.py`:

1. **Model & Variant Normalization (`split_model_and_variant`)**:
   - Uses explicit `(brand, raw_model)` overrides (`MODEL_VARIANT_OVERRIDES`, e.g., `Royal Enfield` + `Continental GT 650 Thunder` → parent model `Continental GT 650`, variant `Thunder`) and a bounded list of trailing trim suffixes (`KNOWN_TRIM_SUFFIXES`, matched only when the parent model already exists for that brand).
   - Preserves the original upstream `model` string inside `MotorcycleVariant.raw_api_payload`.
   - Unrecognized or unrelated model names (e.g., `Thunderbird 350`, `Bullet 350`, `HNTR 350`) are never stripped and default to variant `Standard`.
2. **ABS Extraction (`parse_abs_type`)**:
   - Populates `abs_type` only when `"ABS"` is explicitly stated in `front_brakes` or `rear_brakes` (e.g., `Dual Channel` when both brakes mention ABS, `Single Channel`, `Cornering ABS`, or `ABS`). Leaves `abs_type` as `NULL` when omitted.
3. **Whitespace & NULL-Tolerance**:
   - `_clean_str` collapses repeated whitespace (e.g., `Chain  (final drive)` → `Chain (final drive)`) without altering `raw_api_payload`.
   - Missing upstream fields (`displacement`, `power`, `type`, etc.) remain `NULL`; `MotorcycleModel.launch_year` is not inferred from the imported model year.
