# Intrega Wings

International air agency, flagship airline ticketing, partner stays, curated expeditions, and visa concierge portal built with React 19, TypeScript, Vite 8, Tailwind CSS v4, and Framer Motion.

## Key Features

- **Stacked Multi-Service Hero (`HeroSearch.tsx`)**: Daylight coastal hero with floating 4-tab switcher (**Flight**, **Hotel**, **Tour**, **Visa**), airport swap (`⇄`), split dates (`tabular-nums`), and overlapping monochrome `Search` CTA.
- **Editorial Promotions (`PromotionsSection.tsx`)**: Filterable **Hot Deals** with click-to-copy promo codes, **Intrega Wings × bKash** partner banner, **Special Offers**, and **Gift Cards / Club Limitless** slider.
- **Global Ticketing & Featured Corridors (`FlightsPage.tsx`)**: Flagship Intrega Wings corridors (`LHR → DAC`, `DAC → DXB`, `DAC → CXB`, `DAC → SIN`, etc.) with real Bangladeshi & international carrier emblems (`AirlineLogo.tsx`) and direct seat/checkout handoff.
- **Multi-Channel Checkout (`BookingPage.tsx`)**: Interactive 3-step booking flow with seat map, add-ons, **Bangladesh MFS** (`bKash`, `Nagad`, `Rocket`, `Upay` via SSLCommerz / aamarPay), **Cards** (`Visa`, `Mastercard`, `Amex`), **Binance Pay / Crypto** strict verification gate, and downloadable QR-verified PDF E-Tickets.
- **Curated Tours & Expeditions (`ToursPage.tsx`)**: Staggered 3-pillar editorial showcase (`01 · HILLS`, `02 · SEA`, `03 · FOREST`) with filterable packages and expandable day-by-day itineraries.
- **Full-Width Mega-Menu (`MegaMenuDrawer.tsx`)**: 4-column slide-down navigation drawer (`Travel`, `Extras`, `Rewards`, and dynamic Traveler Account card).
- **Traveler Auth & Profile (`LoginPage.tsx`, `SignUpPage.tsx`, `ProfilePage.tsx`)**: Email/password + **Continue with Google** & **Continue with Apple**, dedicated `/profile` editor with photo upload and passport/cabin preferences that auto-fill booking forms, and auth-gated `/my-bookings`.
- **Editorial Design System**: Warm Alabaster (`#F6F5F0`) light mode & Matte Obsidian (`#141517`) dark mode, `4px` architectural controls, Heritage Navy (`#0F2942`) accents, Lenis smooth scrolling, and kinetic intro preloader (`IntroPreloader.tsx`).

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
