# Intrega Wings

International air agency, flagship airline ticketing, partner stays, curated expeditions, and visa concierge portal built with React 19, TypeScript, Vite 8, Tailwind CSS v4, and Framer Motion.

## Key Features

- **Stacked Multi-Service Hero (`HeroSearch.tsx`)**: Daylight coastal hero with floating 4-tab switcher (**Flight**, **Hotel**, **Tour**, **Visa**), airport swap (`⇄`), split dates (`tabular-nums`), and overlapping monochrome `Search` CTA.
- **Editorial Promotions (`PromotionsSection.tsx`)**: Filterable **Hot Deals** with click-to-copy promo codes, **Intrega Wings × bKash** partner banner, **Special Offers**, and **Gift Cards / Club Limitless** slider.
- **Global Ticketing & Featured Corridors (`FlightsPage.tsx`)**: Flagship Intrega Wings corridors (`LHR → DAC`, `DAC → DXB`, `DAC → CXB`, `DAC → SIN`, etc.) with real Bangladeshi & international carrier emblems (`AirlineLogo.tsx`) and direct seat/checkout handoff.
- **Multi-Channel Checkout (`BookingPage.tsx`)**: Interactive 3-step booking flow with seat map, add-ons, strict manual payment proof verification (**bKash** `+8801785036880`, **Nagad** `01785036880`, **Upay** `01614218407`, **Cards**, and **Binance Pay / Crypto**), Transaction ID (`TxID`) & screenshot upload, and PDF E-Tickets locked until verified.
- **Digital Gift Cards (`/gift-cards`)**: Interactive split 2-column builder with live card preview (`Obsidian` / `Alabaster` editions), `BDT 10,000 – 250,000` denominations, manual payment proof checkout, and `localStorage` balance checker.
- **Curated Tours & Expeditions (`ToursPage.tsx`)**: Staggered 3-pillar editorial showcase (`01 · HILLS`, `02 · SEA`, `03 · FOREST`) with filterable packages and expandable day-by-day itineraries.
- **Full-Width Mega-Menu (`MegaMenuDrawer.tsx`)**: 4-column slide-down navigation drawer (`Travel`, `Extras`, `Rewards`, and dynamic Traveler Account card).
- **Traveler Auth & Profile (`LoginPage.tsx`, `SignUpPage.tsx`, `ProfilePage.tsx`)**: Email/password + **Continue with Google** & **Continue with Apple**, dedicated `/profile` editor with photo upload and passport/cabin preferences that auto-fill booking forms, and auth-gated `/my-bookings`.
- **Editorial Design System**: Warm Alabaster (`#F6F5F0`) light mode & Matte Obsidian (`#141517`) dark mode, `4px` architectural controls, Heritage Navy (`#0F2942`) accents, Lenis smooth scrolling, and a minimal Swiss-editorial intro (`IntroPreloader.tsx`, `1.24s`).

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 8 (route-level `React.lazy` code splitting)
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lenis smooth scrolling
- **Ticketing & Documents:** `jsPDF`, `qrcode`
- **Routing:** `react-router-dom`

## Environment Variables

Copy `.env.example` to `.env` and fill in your credentials for production OAuth and live Bangladesh payment gateways:

```bash
cp .env.example .env
```

- `VITE_GOOGLE_CLIENT_ID` / `VITE_APPLE_CLIENT_ID` — OAuth 2.0 client IDs for social sign-in.
- `VITE_SSLCOMMERZ_STORE_ID` / `VITE_SSLCOMMERZ_API_URL` — SSLCommerz gateway configuration.
- `VITE_AAMARPAY_STORE_ID` / `VITE_AAMARPAY_API_URL` — aamarPay gateway configuration.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npx tsc --noEmit
npm run build
```

---

# Lab Report: Design & Implementation of the Intrega Wings Web Application

| Field | Details |
|---|---|
| **Project Title** | Intrega Wings — International Air Agency & Travel Booking Platform |
| **Date** | December 28, 2026 |
| **Repository** | `montasirtamim/intrega-wings` (branch `main`, commit `1d77f58`) |
| **Deployment** | GitHub Pages — `https://montasirtamim.github.io/intrega-wings/` |
| **Document Type** | Academic Lab Report (Short Format) |

## 1. Objective

To design, implement, optimize, and verify a modern, responsive single-page travel booking web application (**Intrega Wings**) featuring multi-service search (Flights, Hotels, Tours, Visas), digital Gift Cards, strict manual payment proof verification, client-side PDF E-Ticket generation, and a restrained Swiss-editorial design system — while maintaining zero TypeScript errors and clean production bundle splitting.

## 2. Tools & Technologies

| Category | Technology | Version / Spec |
|---|---|---|
| **UI Framework** | React & React DOM | `^19.3.1` |
| **Language** | TypeScript | `~7.0.2` |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^8.3.6` (`^6.1.2`) |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.3.5` |
| **Routing** | React Router DOM | `^7.18.7` |
| **Animation & Scroll** | Framer Motion & Lenis | `^14.14.0` / `^1.3.30` |
| **Icons & Utilities** | `lucide-react`, `qrcode`, `jspdf` | `^1.80.0` / `^1.5.4` / `^4.2.1` |
| **Linting & CI/CD** | `oxlint`, GitHub Actions, GitHub Pages | `^1.90.0` |

## 3. Procedure / Methodology

1. **Design System & Visual Consistency**
   - Established a dual editorial palette: **Warm Alabaster (`#F6F5F0`)** light mode and **Matte Obsidian (`#141517`)** dark mode with hairline borders (`1px`), sharp `4px` rectangular controls (`rounded-[4px]`), `tabular-nums` alignment on numerical data, and unified `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` containers.
   - Removed all gold, amber, yellow, and neon accent hex codes across `src/`.
   - Added a custom SVG favicon (`public/favicon.svg`) and dynamic per-route `document.title` updates.

2. **Navigation, Routing & Multi-Service Search**
   - Implemented lazy-loaded routes (`React.lazy` + `Suspense`) wrapped in a custom `RouteErrorBoundary` to recover automatically from stale chunk hashes after redeployment.
   - Built a 4-tab hero search widget (`Flight`, `Hotel`, `Tour`, `Visa`) with internal routing for Flights/Tours and safe external handoff links (`target="_blank" rel="noopener noreferrer"`) for Hotels and Visas.
   - Transferred the *Featured Intrega Wings Routes* grid from the homepage to `FlightsPage.tsx`, backed by 12 airline logos (`BG`, `BS`, `VQ`, `2A`, `EK`, `QR`, `SQ`, `EY`, `AI`, `TK`, `BA`, `IW`).
   - Built a 3-pillar Tours showcase (`01 · HILLS`, `02 · SEA`, `03 · FOREST`) and a full-width `MegaMenuDrawer`.

3. **Authentication & User Profile**
   - Implemented Login, Sign Up, and Profile views with Google/Apple Sign-In integration (`VITE_GOOGLE_CLIENT_ID`), `localStorage` persistence, and profile-to-booking auto-fill.
   - Removed hardcoded demo credentials and hid the Footer exclusively on `/login` and `/signup`.

4. **Strict Manual Payment Proof Verification Flow**
   - Removed the simulated webhook trigger (`Simulate / Verify Payment`) to eliminate payment bypass paths.
   - Created `PaymentProofUploadForm.tsx` and `PaymentScreenshotLightbox.tsx`, displaying official settlement accounts with one-click copy: **bKash** (`+8801785036880`), **Nagad** (`01785036880`), and **Upay** (`01614218407`).
   - Required Sender Mobile Number, case-insensitive Transaction ID (`TxID`) validation, and drag-and-drop screenshot upload (PNG/JPG/WebP, max 5 MB).
   - Enforced a strict `PENDING_VERIFICATION` gate keeping PDF E-Tickets locked (`Ticket Locked`) in both `BookingPage.tsx` and `MyBookingsPage.tsx` until verified (`CONFIRMED`).

5. **Digital Gift Cards Module (`/gift-cards`)**
   - Developed `GiftCardsPage.tsx` featuring an interactive split 2-column layout: live card preview (`Obsidian` / `Alabaster` editions), denomination selector (`BDT 10,000 – 250,000`), recipient/delivery configuration, manual payment proof checkout, and a `localStorage`-backed balance checker (`intrega_gift_cards`).

6. **Motion & Performance Optimization**
   - Replaced heavy preloader animations with a minimal Swiss-editorial `IntroPreloader.tsx` (`1.24s` total runtime, `transform` and `opacity` only, once per session via `iw_intro_seen`).
   - Configured Lenis smooth scrolling (`lerp: 0.12`) with ref-counted pause/resume for modals/drawers and StrictMode-safe cleanup, wrapped under `<MotionConfig reducedMotion="user">`.
   - Removed heavy `backdrop-blur-*` radii and animated CSS `filter: blur(...)`, applied `loading="eager" fetchPriority="high"` strictly to the hero image and `loading="lazy" decoding="async"` to below-the-fold images, removed unused legacy files, and configured `manualChunks` in `vite.config.ts`.

## 4. Results & Verification

### 4.1 Codebase Audit Results

| Verification Check | Result |
|---|---|
| TypeScript check (`tsc --noEmit` / `tsc -b`) | **Pass** — 0 errors |
| Production build (`npm run build`) | **Pass** — built in `2.93s` |
| Gold / amber / yellow hex scan (`src/`) | **Pass** — 0 matches |
| Heavy blur / animated `filter: blur()` scan | **Pass** — 0 matches |
| Fake simulator / `ADMIN_CUSTOM` leftover scan | **Pass** — 0 matches |
| Legacy unused files removed (6 files) | **Pass** — deleted |
| GitHub Pages SPA fallback (`404.html`) | **Pass** — configured in `.github/workflows/deploy.yml` |
| `/login` render check (dark & light mode, Chromium) | **Pass** — renders cleanly with 0 JS errors |

### 4.2 Production Bundle Output (Selected Chunks)

| Chunk | Raw Size | Gzipped |
|---|---|---|
| `index.html` | 2.03 kB | 0.94 kB |
| `assets/index-*.css` | 76.69 kB | 13.36 kB |
| `assets/index-*.js` (main entry) | 372.35 kB | 111.42 kB |
| `assets/framer-motion-*.js` | 159.35 kB | 54.18 kB |
| `assets/jspdf-*.js` | 400.52 kB | 130.37 kB |
| `assets/HomePage-*.js` | 80.30 kB | 17.20 kB |
| `assets/BookingPage-*.js` | 60.54 kB | 13.05 kB |
| `assets/ToursPage-*.js` | 54.23 kB | 15.46 kB |
| `assets/FlightsPage-*.js` | 41.58 kB | 9.57 kB |
| `assets/GiftCardsPage-*.js` | 35.10 kB | 7.74 kB |
| `assets/MyBookingsPage-*.js` | 15.78 kB | 4.08 kB |

## 5. Limitations & Future Work

- **Backend Persistence:** Bookings, profiles, and gift card orders currently persist in browser `localStorage`; migrating to a database with row-level security (e.g., Supabase / PostgreSQL) is required for multi-device production use.
- **Automated Payment Verification:** The manual proof submission flow stores screenshots and `TxID` locally; connecting live **SSLCommerz / aamarPay** backend IPN webhooks or an authenticated verification endpoint will automate `isVerified: true` transitions.
- **Runtime Performance Profiling:** Build-time and static audits are complete, while formal Lighthouse/FPS frame-time profiling on low-end mobile hardware remains future work.

## 6. Conclusion

The **Intrega Wings** web application satisfies all stated functional, visual, security-gating, and build-optimization objectives. Through disciplined visual restraint, lazy-loaded architecture, GPU-composited motion (`IntroPreloader`, Lenis, Framer Motion), and a strict manual payment proof workflow replacing simulated bypasses, the application builds cleanly in under 3 seconds with zero TypeScript errors and is deployed via GitHub Pages.
