# Intrega Wings

International flight booking platform and flagship airline portal built with React, TypeScript, Vite, and Tailwind CSS.

## Overview

Intrega Wings combines an official airline flight inventory (`IW` fleet routes) with international partner carrier schedules across 105+ airports. Guests can browse routes, inspect aircraft cabin details, and explore the interactive 3D aviation globe before signing in to reserve seats, submit crypto/Binance Pay settlements, and download PDF boarding passes with QR verification.

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 8
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lenis smooth scrolling
- **3D Visualization:** Three.js (`AviationGlobe3D`)
- **Ticketing & Documents:** `jsPDF`, `qrcode`
- **Routing:** `react-router-dom`

## Key Features

- **Kinetic Intro Preloader:** Full-viewport video-masked `INTREGA WINGS` sequence with ambient radial glow, contrail fly-by, and zoom-through portal exit.
- **Interactive 3D Globe:** Drag-and-touch Three.js Earth globe displaying international flight arcs (`DAC`, `LHR`, `DXB`, `NRT`, `ICN`, `JFK`) synced with light/dark themes.
- **Flight Search & Booking Flow:** Multi-airport international search, cabin class selection, seat/baggage add-ons, and downloadable PDF E-Tickets.
- **Strict User Auth & Isolated Storage:** Guest mode restricts booking and checkout until login; bookings are stored per authenticated user account and cleared immediately on logout.
- **Operations Admin Console (`/admin`):** Role-protected dashboard for verifying payment queues, managing fleet routes, updating tours, and reviewing registered travelers.

## Local Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deployment

Configured for GitHub Pages via `.github/workflows/deploy.yml` with SPA fallback (`dist/404.html`). Every push to `main` builds and deploys automatically.
