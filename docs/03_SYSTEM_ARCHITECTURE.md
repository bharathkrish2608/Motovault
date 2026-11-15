# 03 — System Architecture

## 1. Architectural Scope & Current State
This document describes both the long-term target system architecture for MotoVault and the isolated architecture established in the current **Milestone 1**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       CURRENT MILESTONE 1 BOUNDARY                          │
│                                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                         React 18 + Vite                             │   │
│   │            (Tailwind CSS + Framer Motion + Lucide Icons)            │   │
│   │                                                                     │   │
│   │   [Client Browser] ◄───► [Decoupled Mock Dataset & Config]          │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                       ▼ (Future: Phase 4 & Phase 5)
┌─────────────────────────────────────────────────────────────────────────────┐
│                       TARGET FULL-STACK ECOSYSTEM                           │
│                                                                             │
│   ┌───────────────────┐    HTTPS / JSON REST API     ┌──────────────────┐   │
│   │   React 18 SPA    │ ◄──────────────────────────► │  Django REST     │   │
│   │ (Vite Production) │       (JWT Bearer Auth)      │  Framework (DRF) │   │
│   └───────────────────┘                              └────────┬─────────┘   │
│                                                               │             │
│            ┌──────────────────────┬───────────────────────────┼─────────┐   │
│            ▼                      ▼                           ▼         ▼   │
│   ┌─────────────────┐    ┌─────────────────┐         ┌───────┐  ┌───────┐   │
│   │  PostgreSQL 16  │    │ Cloudinary CDN  │         │ Redis │  │Ext API│   │
│   │  Relational DB  │    │ Image Pipeline  │         │ Cache │  │Sync   │   │
│   └─────────────────┘    └─────────────────┘         └───────┘  └───────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Target Component Specifications

### 2.1. Client Layer (Frontend)
- **Technology**: React 18, Vite 5+, JavaScript (ESNext).
- **Styling**: Tailwind CSS with custom automotive design tokens.
- **Animations**: Framer Motion for scroll-linked telemetry effects and micro-interactions.
- **State Management (Target)**: React Context API + TanStack Query (React Query) for server-state caching, optimistic updates, and automatic refetching.
- **Routing (Target)**: React Router v6 for client-side routing across Catalogue, Motorcycle Details, Comparison Matrix, and My Garage cockpit.

### 2.2. Application Server Layer (Backend)
- **Technology**: Python 3.11+ with Django 5.x.
- **REST Engine**: Django REST Framework (DRF) delivering JSON-serialised endpoints.
- **Security & Auth**: `djangorestframework-simplejwt` providing stateless short-lived access tokens ($15\text{ min}$) and revolving refresh tokens ($7\text{ days}$) stored in HttpOnly secure cookies.
- **Permissions**: Granular DRF permission classes (`IsAuthenticated`, `IsOwnerOrReadOnly`).
- **Data Serialization**: ModelSerializers with strict field validation, unit sanitisation, and price normalization.

### 2.3. Persistence Layer (Database)
- **Technology**: PostgreSQL 16.
- **Design Philosophy**: Strongly typed relational schema with foreign key constraints, composite unique indexes, and GIN/Trigram indexes for full-text search across motorcycle brands and models.
- **Migrations**: Native Django ORM migrations tracking all schema alterations.

### 2.4. Media & Asset Pipeline
- **Technology**: Cloudinary CDN.
- **Function**: Secure storage, automatic WebP/AVIF format transcoding, responsive breakpoint generation, and on-the-fly aspect ratio cropping for motorcycle studio photography and user-uploaded garage photos.

### 2.5. Background Processing & External Data Sync
- **Technology**: Celery + Redis broker.
- **Function**: Scheduled polling of upstream motorcycle data providers, price change ingestion, and asynchronous dispatch of maintenance reminder emails.

---

## 3. Communication Protocols & Data Flow

### 3.1. Authentication Flow (JWT)
1. User submits credentials via React frontend to `/api/v1/auth/login/`.
2. DRF validates credentials, verifies password hash (Argon2 / bcrypt), and issues an Access Token & Refresh Token pair.
3. Access Token is held in memory; Refresh Token is set in an `HttpOnly`, `SameSite=Strict`, `Secure` cookie.
4. Subsequent requests pass `Authorization: Bearer <token>` in the HTTP header.
5. An Axios / Fetch interceptor refreshes the access token automatically upon receiving an `HTTP 401 Unauthorized`.

### 3.2. Catalogue & Comparison Ingestion Flow
1. Client requests catalog data `/api/v1/motorcycles/?category=adventure&sort=price_asc`.
2. Backend queries PostgreSQL via optimized `select_related('brand', 'specification')` to prevent $N+1$ query overhead.
3. Response is returned with standard pagination headers (`count`, `next`, `previous`, `results`).
4. High-traffic endpoints are cached at the Redis layer with a TTL of $3600\text{ seconds}$.

---

## 4. Current Milestone Implementation vs Target

| System Aspect | Current Milestone 1 | Target Milestone 4+ |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + Vite SPA | React 18 + Vite SPA + React Router |
| **Backend API** | None (Decoupled Mock Layer) | Django REST Framework |
| **Database** | None (Static JS Mock Objects) | PostgreSQL 16 Relational Engine |
| **Images** | High-res royalty-free placeholders | Cloudinary Media Optimization |
| **Authentication** | Mock state toggle in preview | SimpleJWT + HttpOnly Cookies |
| **Comparison Engine**| Static preview component | Dynamic multi-spec diff matrix |
| **Hosting Strategy** | Static Edge CDN (Vercel/Netlify) | Decoupled CDN + Containerized API (Fly.io/AWS) |
