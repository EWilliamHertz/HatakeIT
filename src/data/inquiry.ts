/**
 * Canonical inquiry vocabulary. These exact English strings are what get
 * stored in Firestore/Neon, so reports stay readable regardless of which
 * language the visitor used. The visible labels live in `src/i18n/inquire.ts`.
 */

export type ServiceCategory =
  | "AI Solutions"
  | "Full-Stack Web App"
  | "3D Experience"
  | "Custom Integration"
  | "Website Rebuild";

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "AI Solutions",
  "Full-Stack Web App",
  "3D Experience",
  "Custom Integration",
  "Website Rebuild",
];

/**
 * Budget bands are aligned to the published store prices: the fixed-scope
 * landing page and storefront starter sit inside the lowest band, so a visitor
 * never has to pick a floor below something we already sell.
 */
export const BUDGET_RANGES = [
  "Under €2 000 — single page, logo or audit",
  "€2 000 – €5 000 — brand + landing page or storefront starter",
  "€5 000 – €12 000 — custom build with integrations",
  "€12 000 – €30 000 — platform, multi-agent or 3D",
  "€30 000+ — enterprise or long-term engagement",
  "Not sure yet — advise me",
];

export const TIMELINES = [
  "Within 2 weeks",
  "3–4 weeks",
  "1–2 months",
  "3+ months",
  "Ongoing / retainer",
  "No fixed deadline",
];

export const DEFAULT_BUDGET_RANGE = BUDGET_RANGES[2];
export const DEFAULT_TIMELINE = TIMELINES[2];
