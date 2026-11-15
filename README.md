# MotoVault — Every Bike. One Place.

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.11-FF0055.svg)](https://www.framer.com/motion/)

> **MotoVault** is a premium motorcycle discovery, comparison, and virtual garage platform engineered for the dynamic Indian motorcycle market. Built on dark automotive minimalism, high-fidelity mechanical specifications, and responsive motion.

---

## 1. Product Introduction & Problem Statement
Motorcycle research in India is deeply fragmented. Prospective riders routinely cross-examine manufacturer brochures, dealership quotes, YouTube dyno runs, and forum threads to evaluate bikes across segments. Once a purchase is made, tracking maintenance schedules and ownership expenses remains largely manual.

**MotoVault** bridges this divide by delivering a unified digital companion:
- **Discover**: Explore machines across *Commuter, Cruiser, Sport, Naked, Adventure, Scooter, and Electric* categories.
- **Analyze**: Evaluate power-to-weight ratios, seat heights, torque curves, and ex-showroom pricing in Indian Rupees ($\text{₹}$).
- **Compare**: Side-by-side spec differential tables pinpointing advantages.
- **Manage**: Virtual garage cockpit to log owned bikes, monitor service schedules, and track dream-bike wishlists.

---

## 2. Current Implementation Status (Milestone 1)

> [!IMPORTANT]
> **Milestone 1 Scope Control**:
> This repository currently contains the **Phase 1: Project Foundation & Landing Page MVP**.
> 
> Future modules (Django REST Framework backend, PostgreSQL database, JWT authentication, live external API sync, and database persistence) are documented in full architectural detail under [`docs/`](docs/) and scheduled for upcoming milestones.

### Implemented in Milestone 1
- [x] **Repository Scaffolding**: Standardized structure with separated `frontend/`, `backend/`, and `docs/`.
- [x] **Comprehensive Documentation Suite**: 7 formal technical architecture documents (`docs/01` to `docs/07`).
- [x] **Frontend Foundation**: React 18 + Vite 5 + Tailwind CSS + Framer Motion.
- [x] **Official Dark Visual Identity**: Palette (`#0A0D14`, `#101722`, `#151C27`, `#FF5722`), typography (`Space Grotesk`, `Inter`, `JetBrains Mono`).
- [x] **Navigation Bar**: Pinned frosted-glass navigation with top scroll progress line and responsive mobile drawer.
- [x] **Hero Showcase**: Bold automotive headlines, Indian market focus badge, dual CTAs, and featured motorcycle visual.
- [x] **Explore Section**: Interactive search bar, category filter pills (*Commuter* to *Electric*), and responsive bike cards with hover zoom.
- [x] **Quick Specs Modal**: Detailed modal displaying displacement, power, torque, kerb weight, seat height, and braking.
- [x] **Compare Section**: 3-way side-by-side specification table with accent leadership badges and 3 supporting feature cards.
- [x] **My Garage Preview**: Mock ownership dashboard featuring 2 owned bikes, 1 wishlist target, 1 service alert, and a monthly expense chart.
- [x] **Signature Scroll Choreography**: Framer Motion scroll-linked floating motorcycle visual, desktop vertical telemetry dots, and road-inspired speed line.
- [x] **Accessibility & Responsiveness**: Semantic HTML, high contrast ($>15:1$), keyboard navigation rings, and `prefers-reduced-motion` compliance.

### Planned for Future Milestones (Not in Milestone 1)
- [ ] Django 5.x & Django REST Framework application server.
- [ ] PostgreSQL 16 database models and migrations.
- [ ] JWT authentication with HttpOnly refresh cookies.
- [ ] Live external motorcycle data ingestion worker (Celery + Redis).
- [ ] Cloudinary media upload and asset optimization pipeline.
- [ ] Multi-bike dynamic comparison engine with user-selected filters.
- [ ] Persistent user garage and maintenance expense logging.

---

## 3. Technology Stack

### Implemented (Frontend)
- **Library**: React 18.3
- **Build Tool**: Vite 5.4
- **Language**: JavaScript (ESNext)
- **Styling**: Tailwind CSS 3.4
- **Motion & Interaction**: Framer Motion 11.11
- **Icons**: Lucide React
- **Typography**: Space Grotesk (Headings), Inter (Body), JetBrains Mono (Specs)

### Planned (Target Architecture)
- **Backend**: Python 3.11+, Django 5.x, Django REST Framework
- **Database**: PostgreSQL 16
- **Cache & Task Queue**: Redis, Celery
- **Media CDN**: Cloudinary
- **Authentication**: `djangorestframework-simplejwt`

---

## 4. Repository Structure

```
MotoVault/
│
├── docs/
│   ├── 01_PROJECT_OVERVIEW.md       # Product vision, target audience & market scope
│   ├── 02_REQUIREMENTS.md           # MVP vs Future functional requirements
│   ├── 03_SYSTEM_ARCHITECTURE.md    # Target architecture vs Milestone 1 boundary
│   ├── 04_DATABASE_DESIGN.md        # Entity-relationship diagram & table schemas
│   ├── 05_API_INTEGRATION.md        # External motorcycle data ingestion strategy
│   ├── 06_UI_UX_DESIGN.md           # Visual identity, tokens, typography & a11y
│   └── 07_DEVELOPMENT_ROADMAP.md    # 8-phase execution roadmap with deliverables
│
├── frontend/
│   ├── public/                      # Static assets & SVG favicon
│   ├── src/
│   │   ├── assets/                  # Brand vectors & imagery
│   │   ├── components/              # Reusable UI (Navbar, BikeCard, Button, etc.)
│   │   ├── sections/                # Page sections (Hero, Explore, Compare, Garage)
│   │   ├── data/                    # Mock motorcycle dataset & site configuration
│   │   ├── hooks/                   # Custom hooks (useScrollSpy)
│   │   ├── layouts/                 # LandingLayout shell
│   │   ├── styles/                  # Tailwind CSS root & custom utilities
│   │   ├── App.jsx                  # Root application component
│   │   └── main.jsx                 # React DOM mount point
│   │
│   ├── index.html                   # HTML template & Google Fonts preconnect
│   ├── package.json                 # Frontend dependencies & scripts
│   ├── postcss.config.js            # PostCSS configuration
│   ├── tailwind.config.js           # Custom automotive theme tokens
│   └── vite.config.js               # Vite build configuration
│
├── backend/
│   └── README.md                    # Backend roadmap (Reserved for Milestone 4)
│
├── README.md                        # Master repository documentation
└── .gitignore                       # Multi-stack git exclusion rules
```

---

## 5. Local Development Setup

### Prerequisites
- **Node.js**: v18.0+ (Tested on v22.13+)
- **npm**: v9.0+ (Tested on v10.9+)

### Installation & Execution

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd MOTOVAULT
   ```

2. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Start the local development server**:
   ```bash
   npm run dev
   ```
   The application will be accessible at: `http://localhost:3000`

5. **Build for production**:
   ```bash
   npm run build
   ```
   Outputs optimized static assets to `frontend/dist/`.

6. **Preview production build locally**:
   ```bash
   npm run preview
   ```

---

## 6. Phased Development Roadmap

| Phase | Description | Status |
| :---: | :--- | :---: |
| **1** | **Product Planning & Landing Page MVP** | **Completed** |
| **2** | Motorcycle API Research & Data Strategy | Scheduled |
| **3** | Comprehensive UI/UX Design System | Scheduled |
| **4** | Backend & Database Development (Django + PostgreSQL) | Scheduled |
| **5** | Motorcycle Data Ingestion Pipeline (Celery + Cloudinary) | Scheduled |
| **6** | Frontend Application Development (Catalogue & Garage) | Scheduled |
| **7** | Integration, Security & Performance Testing | Scheduled |
| **8** | Production Deployment & Cloud Monitoring | Scheduled |

Refer to [`docs/07_DEVELOPMENT_ROADMAP.md`](docs/07_DEVELOPMENT_ROADMAP.md) for full phase deliverables and exit criteria.

---

## 7. License & Attribution
- **License**: MIT
- **Data Notice**: All prices, power ratings, and dimensions in Milestone 1 represent illustrative sample data for UI demonstration purposes until verified against OEM specification sheets.
