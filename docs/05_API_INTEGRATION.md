# 05 — API Integration & External Data Strategy

## 1. Document Purpose & Current Evaluation Status
This document establishes the architectural criteria and data governance policy for integrating external motorcycle specification and pricing APIs into MotoVault.

> [!IMPORTANT]
> **API Selection Notice**:
> The primary external automotive API provider is currently under technical evaluation.
> **No live external API integration is configured or called during Milestone 1.**
> The frontend exclusively utilizes verified local mock objects conforming to the schema defined herein.

---

## 2. External Motorcycle API Requirements

Any prospective data provider evaluated for MotoVault must fulfill the following criteria:

1. **Market Coverage**: Comprehensive coverage of two-wheeler manufacturers operating in India (Royal Enfield, Hero MotoCorp, Bajaj Auto, TVS Motor, KTM, Yamaha, Honda Motorcycle & Scooter India, Suzuki, Triumph, BMW Motorrad, Kawasaki, Ducati, Ather Energy, Ola Electric).
2. **Granular Metric Depth**: Support for discrete variant-level mechanical parameters rather than generic model overviews.
3. **Price Currency & Accuracy**: Regular updates reflecting ex-showroom prices in Indian Rupees ($\text{₹}$) across key metropolitan tiers (Delhi, Mumbai, Bengaluru, Chennai).
4. **Data Delivery**: Standard RESTful JSON or GraphQL over HTTPS with deterministic response schemas.

---

## 3. Expected Ingestion Fields

```
Provider Payload ──► Validation Pipe ──► Normalisation Engine ──► PostgreSQL Storage
```

### 3.1. Core Identity & Categorization
- `make` / `brand_name` (e.g., "KTM")
- `model_name` (e.g., "390 Duke")
- `variant_name` (e.g., "Standard BS6 Phase 2")
- `category` (Mapped to: Commuter, Cruiser, Sport, Naked, Adventure, Scooter, Electric)
- `launch_year` (Integer)

### 3.2. Powertrain & Performance
- `displacement_cc` (Float, cubic capacity)
- `cylinder_count` (Integer)
- `cooling_type` (Air, Liquid, Oil-cooled)
- `peak_power_ps` & `peak_power_rpm` (Normalized to PS)
- `peak_torque_nm` & `peak_torque_rpm` (Normalized to Nm)
- `transmission_gears` (Integer)
- `clutch_type` (Wet multiplate, Slipper/Assist)

### 3.3. Chassis, Dimensions & Ergonomics
- `kerb_weight_kg` (Kilograms)
- `seat_height_mm` (Millimetres)
- `ground_clearance_mm` (Millimetres)
- `fuel_tank_capacity_l` (Litres)
- `wheelbase_mm` (Millimetres)

### 3.4. Braking & Tyres
- `front_brake_type` (Disc / Drum diameter in mm)
- `rear_brake_type` (Disc / Drum diameter in mm)
- `abs_channels` (Single Channel, Dual Channel, Cornering ABS)
- `tyre_sizes` (e.g., "110/70 R17 Front, 150/60 R17 Rear")

---

## 4. Ingestion Constraints & Policies

### 4.1. Rate Limits & Quotas
- API calls must never occur directly from client browsers to protect API secrets and prevent quota exhaustion.
- All requests must funnel through our backend ingestion worker (`Celery` task runner).
- The worker will employ exponential backoff with a maximum concurrency of 5 requests per second and respect `Retry-After` headers.

### 4.2. Data Validation Layer
- Incoming JSON will be validated against strict `pydantic` schemas before database writes.
- Range checks ensure physical sanity (e.g., displacement between $50\text{cc}$ and $2500\text{cc}$, kerb weight between $80\text{kg}$ and $450\text{kg}$).
- Null or missing fields will be flagged for manual editorial review rather than silently failing or corrupting metrics.

### 4.3. Data Normalisation
- Conversion of non-standard units (e.g., converting $\text{kW}$ to $\text{PS}$, $\text{lb-ft}$ to $\text{Nm}$, $\text{lbs}$ to $\text{kg}$, $\text{inches}$ to $\text{mm}$).
- Currency parsing: Cleaning raw strings to standard `Decimal(10, 2)` representations and formatting for Indian numbering convention ($\text{₹}2,25,000$).

### 4.4. Source Attribution & Intellectual Property
- When required by provider terms of service, attribution badges ("Data sourced via [Provider Name]") will be displayed discreetly on detail pages.
- Specification sheets represent factual technical data; editorial summaries and UI copy will remain original MotoVault intellectual property.

### 4.5. Image Licensing Strategy
- External API photographic feeds often carry restrictive syndication licenses.
- MotoVault enforces a hybrid media strategy:
  1. Primary motorcycle imagery will utilize licensed press-kit assets from manufacturers or royalty-free automotive photography.
  2. All external assets are ingested, hashed, and mirrored to Cloudinary to eliminate hotlinking vulnerabilities and broken URLs.
  3. Placeholder/fallback automotive silhouettes will be supplied whenever studio photos are unavailable.

---

## 5. Storage Strategy
- **Master Repository**: PostgreSQL acts as the single source of truth; third-party APIs are treated as upstream sync sources, never as real-time run-time dependencies for user traffic.
- **Cache Invalidation**: Redis caches for model specifications expire after 24 hours, or immediately upon manual administrative override.
