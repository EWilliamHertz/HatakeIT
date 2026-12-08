# Hatake IT — Nordic Technology

Production-ready, mobile-first (`375px`+), multi-page technical agency and autonomous AI studio platform built for **Hatake IT** (*Nordic Technology*).

## Architecture & Flagship Stack

- **Framework:** Next.js 14 (App Router, TypeScript strict mode)
- **Visual System:** Deep Nordic Obsidian (`#050B14`), Midnight Slate glassmorphism (`#0B192C`), Electric Ice Cyan (`#38BDF8` / `#22D3EE`), `Space Grotesk` + `Inter` + `JetBrains Mono`
- **3D & Motion:** Three.js (`@react-three/fiber` + `@react-three/drei`) 60fps interactive Nordic circuit visuals with automatic `prefers-reduced-motion` / low-power SVG fallbacks, plus Framer Motion page & layout transitions
- **Backend & Identity:**
  - **Firebase (`hatakeit`):** Email/Password Authentication, Google Sign-In, and Cloud Firestore real-time persistence with hardened `firestore.rules`
  - **Neon DB (Serverless PostgreSQL):** Drizzle ORM schema (`src/db/schema.ts`) + out-of-the-box runtime fallback & seed script (`npm run db:seed`)
- **Core Capabilities Showcase:** 3D Animations, Firebase, Vercel, Neon DB, GitHub, Antigravity, and Carbon

## Multi-Page Sitemap

1. `/` — Full-viewport mobile-first Hero, interactive 3D WebGL Nordic Circuit Core, 7-pillar Stack Grid, Featured Deployments, and Direct Inquiry Banner
2. `/ai-solutions` — 6 expandable AI engineering architecture blueprints
3. `/portfolio` — *The Vercel Resume* filterable showcase with detail drawer & live links
4. `/store` — *Nordic Store (SEK)* featuring turnkey AI systems, 3D WebGL kits, Swedish VAT (`Exkl. / Inkl. 25% moms`) toggle, slide-out SEK shopping cart, and order checkout
5. `/capabilities` — Interactive 3D stack constellation & Framer Motion System-Architecture Visualizer
6. `/inquire` — Segmented Project Inquiry & 5-Star Feedback submission system (Cloud Firestore + Neon DB API persistence)
7. `/admin` — Protected Admin Console (`.env` Admin Password + Firebase Email/Password + Google Sign-In) with **Store Product & SEK Pricing Manager**, 6-module **AI Methods Academy**, Inquiries/Feedback Inbox, and live Portfolio CMS

## Quick Start

```bash
cp .env.example .env.local
npm install
npm run db:seed
npm run dev
```

© 2026 Hatake IT — Nordic Technology. All rights reserved.
