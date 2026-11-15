# 04 — Database Design

## 1. Architectural Overview & Status
This document specifies the conceptual and logical relational database schema for MotoVault.

> [!IMPORTANT]
> **Design Phase Notice**:
> In accordance with **Milestone 1** guidelines, no actual database models, SQL tables, or Django ORM migrations are generated in this phase.
> The entities below define the technical blueprint for implementation in **Phase 4 (Backend & Database Development)** using PostgreSQL 16.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ GARAGE_ENTRY : owns
    USER ||--o{ WISHLIST_ENTRY : saves
    BRAND ||--o{ MOTORCYCLE : manufactures
    MOTORCYCLE ||--|{ VARIANT : offers
    VARIANT ||--|| SPECIFICATION : defines
    MOTORCYCLE ||--o{ MOTORCYCLE_IMAGE : showcases
    GARAGE_ENTRY ||--o{ MAINTENANCE_RECORD : logs
    GARAGE_ENTRY ||--o{ EXPENSE : incurs
    VARIANT ||--o{ GARAGE_ENTRY : references
    VARIANT ||--o{ WISHLIST_ENTRY : references

    USER {
        uuid id PK
        string email UK
        string username UK
        string password_hash
        string full_name
        string avatar_url
        boolean is_active
        timestamp created_at
    }

    BRAND {
        uuid id PK
        string name UK
        string slug UK
        string country_of_origin
        string logo_url
        text description
    }

    MOTORCYCLE {
        uuid id PK
        uuid brand_id FK
        string name
        string slug UK
        string category
        decimal starting_price_inr
        text summary
        boolean is_discontinued
        timestamp created_at
    }

    VARIANT {
        uuid id PK
        uuid motorcycle_id FK
        string variant_name
        decimal ex_showroom_price_inr
        string colorway
        boolean has_abs
        boolean has_quickshifter
    }

    SPECIFICATION {
        uuid id PK
        uuid variant_id FK
        decimal displacement_cc
        decimal max_power_ps
        int max_power_rpm
        decimal max_torque_nm
        int max_torque_rpm
        int gearbox_gears
        string cooling_system
        decimal kerb_weight_kg
        decimal seat_height_mm
        decimal fuel_capacity_litres
        decimal claimed_mileage_kmpl
        string front_brake_type
        string rear_brake_type
    }

    MOTORCYCLE_IMAGE {
        uuid id PK
        uuid motorcycle_id FK
        string image_url
        string alt_text
        boolean is_primary
        string angle_tag
    }

    GARAGE_ENTRY {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        string custom_nickname
        string registration_number
        int current_odometer_km
        date purchase_date
        boolean is_primary_ride
        string notes
    }

    WISHLIST_ENTRY {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        decimal target_budget_inr
        text notes
        timestamp added_at
    }

    MAINTENANCE_RECORD {
        uuid id PK
        uuid garage_entry_id FK
        date service_date
        int odometer_at_service_km
        string service_type
        string service_center_name
        decimal total_cost_inr
        text technician_notes
    }

    EXPENSE {
        uuid id PK
        uuid garage_entry_id FK
        date expense_date
        string expense_category
        decimal amount_inr
        decimal fuel_litres
        text notes
    }
```

---

## 3. Entity Definitions & Conceptual Relationships

### 3.1. Core Identity & Access
- **`USER`**: Stores authenticated user accounts. A user can own multiple garage entries (`1:N`) and maintain multiple wishlist items (`1:N`). Primary keys are UUIDv4 to prevent enumeration attacks.

### 3.2. Automotive Catalog
- **`BRAND`**: Represents motorcycle manufacturers (e.g., Royal Enfield, KTM, TVS, Yamaha, Triumph). One brand produces multiple motorcycles (`1:N`).
- **`MOTORCYCLE`**: The top-level model entity (e.g., *Himalayan 450*, *390 Duke*, *Apache RR 310*). Categorized by riding style (`Commuter`, `Cruiser`, `Sport`, `Naked`, `Adventure`, `Scooter`, `Electric`).
- **`VARIANT`**: Commercial trim levels of a motorcycle model (e.g., *Standard*, *Tubeless Spoke Edition*, *Quickshifter Pack*). Holds specific ex-showroom pricing in Indian Rupees.
- **`SPECIFICATION`**: Granular engineering metrics associated one-to-one (`1:1`) with a specific variant. Captures engine dynamics, dimensions, weights, and braking hardware.
- **`MOTORCYCLE_IMAGE`**: Curated studio photos and gallery assets tied to a motorcycle. Includes angle tags (e.g., *hero_side*, *cockpit*, *front_three_quarter*).

### 3.3. Personal Garage & Post-Purchase Tracking
- **`GARAGE_ENTRY`**: Represents a physical motorcycle owned by an authenticated user. Connects a specific user to a catalog `VARIANT`. Tracks current odometer reading and purchase date.
- **`WISHLIST_ENTRY`**: Bookmarked motorcycles representing purchase intentions. Enables price drop alerting and savings target tracking.
- **`MAINTENANCE_RECORD`**: Service history logged against an owned motorcycle in `GARAGE_ENTRY` (`1:N`). Captures scheduled maintenance, oil changes, tire replacements, and warranty actions.
- **`EXPENSE`**: Operational costs logged against an owned motorcycle (`1:N`). Categorized into *Fuel*, *Insurance*, *Accessories*, *Maintenance*, and *Tolls*.

---

## 4. Key Integrity Constraints & Indexing Strategy
1. **Uniqueness**: Composite unique constraint on `(user_id, variant_id)` for `WISHLIST_ENTRY` to prevent duplicate bookmarks.
2. **Cascading Rules**:
   - Deleting a `USER` cascades to `GARAGE_ENTRY` and `WISHLIST_ENTRY`.
   - Deleting a `MOTORCYCLE` is restricted (`RESTRICT` / `PROTECT`) if active `GARAGE_ENTRY` records reference it.
3. **Indexing Strategy**:
   - `B-Tree` index on `(brand_id, starting_price_inr)` for catalog filtering.
   - `GIN` index on `name` using `pg_trgm` extension for fuzzy autocomplete search.
   - Compound index on `(user_id, is_primary_ride)` for rapid garage dashboard retrieval.
