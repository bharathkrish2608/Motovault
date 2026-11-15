# 02 — Requirements Specification

## 1. Document Scope & Milestone Status
This document establishes the functional and non-functional requirements for MotoVault.

> [!IMPORTANT]
> **Implementation Status Notice**:
> The currently active milestone (**Milestone 1**) covers the **Project Foundation & Landing Page MVP**.
> All catalog browsing, authenticated member portals, database persistence, and comparison engines specified below are planned milestone requirements and are **not yet implemented**.
> The landing page serves as the architectural baseline, interactive visual preview, and brand anchor.

---

## 2. Milestone Breakdown Overview

```mermaid
flowchart LR
    M1["Milestone 1 (ACTIVE)<br/>Foundation & Landing Page MVP"] --> M2["Milestone 2<br/>Motorcycle API Strategy & Research"]
    M2 --> M3["Milestone 3<br/>UI/UX Component System"]
    M3 --> M4["Milestone 4<br/>Backend & PostgreSQL Models"]
    M4 --> M5["Milestone 5<br/>Catalog, Detail Pages & Filters"]
    M5 --> M6["Milestone 6<br/>Auth, Garage & Wishlist MVP"]
    M6 --> Future["Future Releases<br/>Maintenance, Expenses, Community"]
```

---

## 3. Planned MVP Requirements

### 3.1. Motorcycle Catalogue
- **REQ-CAT-01**: Browse catalog by major segments: *Commuter, Cruiser, Sport, Naked, Adventure, Scooter, Electric*.
- **REQ-CAT-02**: Display motorcycle overview cards with model name, manufacturer logo/badge, starting ex-showroom price, engine displacement, peak power, and primary hero image.
- **REQ-CAT-03**: Pagination and infinite scroll handling for high-volume browsing.

### 3.2. Motorcycle Detail Pages
- **REQ-DET-01**: Comprehensive specification sheet covering:
  - **Engine & Transmission**: Displacement, cooling, valvetrain, bore/stroke, compression ratio, power, torque, gearbox, clutch type.
  - **Chassis & Suspension**: Frame type, front fork type/travel, rear monoshock/twin shock, rake angle.
  - **Brakes & Tyres**: Front/rear disc size, ABS channels, tyre dimensions (front/rear), wheel type.
  - **Dimensions & Capacities**: Kerb weight, ground clearance, seat height, wheelbase, fuel tank capacity, reserve capacity.
  - **Electricals & Tech**: Headlamp/tail-lamp type, display console (LCD/TFT), Bluetooth connectivity, riding modes, traction control, quickshifter.
- **REQ-DET-02**: Variant breakdown detailing price differential and feature matrix.
- **REQ-DET-03**: High-resolution image gallery (studio angles, action shots, colorway previews).

### 3.3. Search and Filtering
- **REQ-SRCH-01**: Instant keyword search across brands, models, and variant names.
- **REQ-FLTR-01**: Multi-facet filter engine:
  - Price Range (Slider: $\text{₹}50,000$ to $\text{₹}25,00,000+$).
  - Engine Displacement tiers ($<150\text{cc}$, $150–250\text{cc}$, $250–500\text{cc}$, $>500\text{cc}$).
  - Body Style / Category.
  - Manufacturer / Brand.
  - Braking Setup (Single Channel ABS, Dual Channel ABS, Switchable ABS).
  - Transmission (Manual, Automatic/CVT, Quickshifter-enabled).

### 3.4. Motorcycle Comparison
- **REQ-CMP-01**: Support side-by-side comparison of up to three motorcycles simultaneously.
- **REQ-CMP-02**: Visual highlighting of superior metrics (e.g., higher power-to-weight ratio, lighter kerb weight, lower seat height for accessibility).
- **REQ-CMP-03**: Direct export or shareable comparison link.

### 3.5. Authentication & User Profiles
- **REQ-AUTH-01**: User registration and login using secure JSON Web Tokens (JWT).
- **REQ-AUTH-02**: Protected profile management (name, email, location, avatar).
- **REQ-AUTH-03**: Secure password reset flow via transactional email.

### 3.6. Personal Garage ("My Garage")
- **REQ-GAR-01**: Add owned motorcycles to user profile with purchase date, colorway, registration number (private), and current odometer reading.
- **REQ-GAR-02**: Set a "Primary Ride" indicator.
- **REQ-GAR-03**: Manage multiple motorcycles within a single user account.

### 3.7. Wishlist
- **REQ-WSH-01**: One-click bookmarking of motorcycles to a personal wishlist.
- **REQ-WSH-02**: Tracking target purchase dates or dream bikes with price change visibility.

---

## 4. Planned Future Enhancements (Post-MVP)

- **FUT-MNT-01 — Maintenance Tracking**: Log routine service dates, workshop visits, parts replaced, and technician notes.
- **FUT-EXP-01 — Expense Tracking**: Log fuel fill-ups, calculate real-world mileage ($\text{km/l}$), insurance renewals, and accessory costs with visual expense breakdowns.
- **FUT-REM-01 — Service Reminders**: Automated notifications (email/push) based on time intervals or estimated odometer milestones.
- **FUT-RID-01 — Riding History & Logs**: Record trip distances, scenic routes, terrain notes, and photo journals.
- **FUT-COM-01 — Community & Verified Owner Reviews**: Peer reviews restricted to verified owners of the specific model.
- **FUT-AI-01 — AI Recommendation Engine**: Vector-based machine learning matcher suggesting optimal motorcycles based on user height, riding style, commuting terrain, and budget.

---

## 5. Non-Functional Requirements

| Dimension | Specification |
| :--- | :--- |
| **Performance** | Initial landing page load under $1.5\text{s}$ on standard 4G broadband; Core Web Vitals (LCP $<2.5\text{s}$, CLS $<0.1$, FID $<100\text{ms}$). |
| **Accessibility (a11y)** | WCAG 2.1 Level AA conformance, descriptive alt texts, keyboard focus rings, and explicit `prefers-reduced-motion` fallbacks. |
| **Responsiveness** | Fluid breakpoints for Mobile ($320\text{px}–640\text{px}$), Tablet ($641\text{px}–1024\text{px}$), and Desktop ($1025\text{px}+$); zero horizontal overflow. |
| **Security** | OWASP Top 10 compliance, CSRF tokens, strict CORS policies, bcrypt password hashing, and zero credentials in client-side code. |
| **Maintainability** | Modular component hierarchy, decoupled mock datasets, and strict separation between presentation and data layers. |
