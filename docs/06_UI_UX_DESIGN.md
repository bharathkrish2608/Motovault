# 06 — UI/UX Design System & Visual Identity

## 1. Design Philosophy
MotoVault is engineered to evoke the aesthetic language of a high-end luxury automotive manufacturer combined with the speed and precision of a modern tech product.

- **Cinematic**: Immersive dark surfaces, dramatic lighting cues, and high-impact motorcycle photography.
- **Modern & Sophisticated**: Clean geometric proportions, razor-thin borders, and crisp typographic hierarchy.
- **Automotive-Focused**: Metrics, tachometers, engineering specs, and mechanical textures take center stage.
- **Restrained**: Anti-template, non-cartoonish, zero gaudy multi-color gradients or gratuitous glassmorphic overload. Frosted glass is used selectively on navigation and floating telemetry panels.

---

## 2. Official Colour Palette

```
#0A0D14  [Background Primary]
#101722  [Background Secondary]
#151C27  [Card & Panel Surface]
#F5F5F5  [Primary High-Contrast Text]
#9CA3AF  [Secondary Text]
#FF5722  [Brand Accent — Ignition Flame]
rgba(255, 255, 255, 0.12) [Subtle Precision Border]
```

### Detailed Token Reference

| Role | HEX / Value | Application Rule |
| :--- | :--- | :--- |
| **Canvas Background** | `#0A0D14` | The primary deep midnight background across all viewports. |
| **Secondary Background** | `#101722` | Alternating section backdrops, subtle depth elevation. |
| **Surface / Card Background** | `#151C27` | Component containers, motorcycle preview cards, data panels. |
| **Primary Text** | `#F5F5F5` | Headlines, primary card titles, key metric numbers. |
| **Secondary Text** | `#9CA3AF` | Supporting descriptions, specification labels, metadata. |
| **Brand Accent** | `#FF5722` | Primary buttons, active tabs, progress bars, spec highlights. |
| **Precision Border** | `rgba(255, 255, 255, 0.12)` | Subtle 1px boundaries framing cards, navbar, and dividers. |
| **Accent Glow** | `rgba(255, 87, 34, 0.25)` | Controlled radial glows behind hero accents and active indicators. |

> [!WARNING]
> **Accent Usage Policy**: Never introduce competing secondary accent colors (e.g., neon green, bright blue). All interactive emphasis, focus indicators, and highlight markers must strictly leverage `#FF5722`.

---

## 3. Typography Architecture

### 3.1. Font Families
1. **Headings**: `Space Grotesk` (Weights: 600 SemiBold, 700 Bold) — Bold, architectural, confident.
2. **Body & Interface**: `Inter` (Weights: 400 Regular, 500 Medium) — Clean, neutral, exceptional legibility.
3. **Specs & Telemetry**: `JetBrains Mono` (Weights: 500 Medium, 600 SemiBold) — Precision monospaced layout for numbers, currencies ($\text{₹}$), and technical units ($\text{cc}$, $\text{PS}$, $\text{Nm}$, $\text{kg}$).

### 3.2. Typographic Scale

| Level | Size | Weight | Tracking | Line Height |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | $3.5\text{rem}–5.0\text{rem}$ ($56–80\text{px}$) | Bold (700) | $-0.02\text{em}$ | $1.05$ |
| **Section Heading** | $2.25\text{rem}–3.0\text{rem}$ ($36–48\text{px}$) | Bold (700) | $-0.015\text{em}$ | $1.15$ |
| **Subsection / Card Title** | $1.25\text{rem}–1.5\text{rem}$ ($20–24\text{px}$) | SemiBold (600) | Normal | $1.3$ |
| **Body Regular** | $1.0\text{rem}$ ($16\text{px}$) | Regular (400) | Normal | $1.6$ |
| **Data Metric Large** | $1.5\text{rem}–1.75\text{rem}$ ($24–28\text{px}$) | SemiBold (600) | Mono | $1.2$ |
| **Data Label / Caption** | $0.75\text{rem}–0.875\text{rem}$ ($12–14\text{px}$) | Medium (500) | $+0.05\text{em}$ uppercase | $1.4$ |

---

## 4. Spacing, Grid & Layout

- **Base Unit**: 8-point harmonic spacing grid ($4\text{px}$, $8\text{px}$, $16\text{px}$, $24\text{px}$, $32\text{px}$, $48\text{px}$, $64\text{px}$, $96\text{px}$, $128\text{px}$).
- **Container Max Width**: `max-w-7xl` ($1280\text{px}$) with standard padding (`px-4 sm:px-6 lg:px-8`).
- **Section Padding**: Generous negative space with $80\text{px}–120\text{px}$ vertical breathing room between major story beats.

---

## 5. Component Patterns

### 5.1. Navigation Bar
- Pinned at top with subtle `backdrop-blur-md bg-[#0A0D14]/80 border-b border-white/10`.
- Integrated scroll progress line at topmost edge ($2\text{px}$, `#FF5722`).
- Responsive drawer for mobile viewports with clean slide-over animation.

### 5.2. Motorcycle Preview Card (`BikeCard`)
- Container: Surface `#151C27`, border `border-white/10`, rounded `rounded-xl`.
- Aspect Ratio: High-fidelity $16:9$ image container with subtle gradient overlay.
- Interaction: Image scale ($1.05\times$) on hover, card elevation $-4\text{px}$ transform with soft accent shadow.
- Data Grid: $3$-column spec strip (Displacement, Power, Price) formatted with `JetBrains Mono`.

### 5.3. Buttons (`Button`)
- **Primary**: Background `#FF5722`, text `#FFFFFF`, hover `#E64A19`, active scale $0.98\times$, subtle orange drop shadow.
- **Secondary / Outline**: Transparent background, border `1px solid rgba(255,255,255,0.2)`, text `#F5F5F5`, hover `border-[#FF5722] text-[#FF5722]`.
- **Ghost**: Minimalist text button with hover underline or icon nudge.

---

## 6. Animation Guidelines & Scroll Storytelling

- **Engine**: Framer Motion.
- **Motion Principles**:
  - Easing: Custom cubic-bezier automotive deceleration curve `[0.16, 1, 0.3, 1]`.
  - Durations: $200–350\text{ms}$ for micro-interactions; $600–800\text{ms}$ for section transitions.
- **Signature Scroll Motorcycle**:
  - A persistent hero motorcycle visual transforms smoothly across scroll checkpoints:
    1. **Hero**: Prominently right-aligned, large scale.
    2. **Explore**: Transitioned towards upper center at scaled perspective.
    3. **Compare**: Shifted right with slight dynamic pitch.
    4. **My Garage**: Centered, softly diffused as an ambient automotive background.
- **Accessibility Safeguard**: Full respect for `prefers-reduced-motion: reduce`. When active, all sticky transform choreography falls back to static standard flow.

---

## 7. Responsive Breakpoint Strategy

| Breakpoint | Width Range | Layout Adaptation |
| :--- | :--- | :--- |
| **Mobile** | $<640\text{px}$ (`sm`) | Single-column cards, full-width CTAs, hidden vertical nav dots, sliding mobile drawer. |
| **Tablet** | $640\text{px}–1024\text{px}$ (`md`) | 2-column card grid, scaled hero typography, responsive side-by-side spec comparison table. |
| **Desktop** | $>1024\text{px}$ (`lg`/`xl`) | Full cinematic storytelling, 3-column explore cards, vertical telemetry dots, pinned scroll visual. |

---

## 8. Accessibility (a11y) Conformance
- High contrast ratios: Text `#F5F5F5` against `#0A0D14` exceeds $15:1$ (far surpassing WCAG AAA $7:1$).
- Secondary text `#9CA3AF` against `#151C27` maintains $5.1:1$ (exceeding WCAG AA $4.5:1$).
- Focus Rings: Interactive elements show a distinct $2\text{px}$ outline `#FF5722` with $2\text{px}$ offset when navigated via keyboard (`focus-visible:ring-2 focus-visible:ring-[#FF5722]`).
- Screen Readers: Meaningful `aria-label` attributes on icon-only buttons and semantic HTML tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).
