/**
 * Investor relations data model.
 *
 * The uplift is contractual and per contribution: every contribution carries
 * its own 36-month clock. A later, larger contribution can never pull an
 * earlier one forward, and contributions cannot be merged to game the term.
 */

export const TERM_MONTHS = 36;
export const UPLIFT_RATE = 0.1;
export const MIN_INVESTMENT_EUR = 50;
export const MIN_DONATION_EUR = 1;

export type ContributionKind = "investment" | "donation" | "ownership";

export type InvestorVehicleId =
  | "hatake-holding"
  | "glimmerfall-tcg"
  | "storefronts"
  | "ai-hardware";

export interface InvestmentVehicle {
  id: InvestorVehicleId;
  name: string;
  thesis: string;
  uses: string[];
}

export const INVESTMENT_VEHICLES: InvestmentVehicle[] = [
  {
    id: "hatake-holding",
    name: "Hatake IT Holding",
    thesis:
      "The studio itself: engineering capacity, client delivery and the shared infrastructure every venture runs on.",
    uses: ["Employee salaries", "Server halls & colocation", "Company operating costs"],
  },
  {
    id: "glimmerfall-tcg",
    name: "GlimmerFall TCG",
    thesis:
      "The trading-card game, its digital arena and the physical print run — sealed product, booster boxes and starter decks.",
    uses: [
      "Booster box & starter deck print runs",
      "Sealed TCG product inventory",
      "Art, design & tournament operations",
    ],
  },
  {
    id: "storefronts",
    name: "Hatake TCG Enterprise",
    thesis:
      "The .eu portal, .shop (B2B and B2C) and .social collector network, plus merchandise and logistics.",
    uses: [
      "TCG product purchasing",
      "Merchandise production",
      "Warehousing, fulfilment & marketplace fees",
    ],
  },
  {
    id: "ai-hardware",
    name: "AI & Hardware",
    thesis:
      "Physical compute for the studio's agentic systems and the hardware line sold through the store.",
    uses: ["GPU & AI hardware", "Server halls", "Prototyping & tooling"],
  },
];

export const FUND_ALLOCATION: { label: string; share: number; detail: string }[] = [
  {
    label: "Sealed TCG product & print runs",
    share: 30,
    detail:
      "GlimmerFall booster boxes, starter decks and sealed inventory across the .shop storefronts.",
  },
  {
    label: "AI & server hardware",
    share: 25,
    detail:
      "GPU compute, storage and colocation for the studio's agentic systems and client platforms.",
  },
  {
    label: "Merchandise & storefront operations",
    share: 20,
    detail:
      "Hatake.TCG merchandise, packaging, warehousing and B2B/B2C marketplace operations.",
  },
  {
    label: "Engineering & salaries",
    share: 20,
    detail:
      "The people who build and maintain the platforms, plus the studio's operating costs.",
  },
  {
    label: "Reserve",
    share: 5,
    detail:
      "A small liquidity buffer so a delayed shipment never stalls an active project.",
  },
];

export interface DonorWallEntry {
  name: string;
  joined: string;
  anonymous: boolean;
}

/**
 * Public donor wall. Amounts are never stored in this list, never returned by
 * the API, and never rendered anywhere on the site.
 */
export const DONOR_WALL: DonorWallEntry[] = [
  { name: "Patricia H.", joined: "2026-11-02", anonymous: false },
  { name: "M. Lindqvist", joined: "2026-11-09", anonymous: false },
  { name: "Anonymous supporter", joined: "2026-11-17", anonymous: true },
  { name: "J. Bergström", joined: "2026-11-24", anonymous: false },
  { name: "Anonymous supporter", joined: "2026-12-01", anonymous: true },
  { name: "S. Ahlberg", joined: "2026-12-05", anonymous: false },
];

export const OWNERSHIP_TRACKS = [
  {
    title: "Project-level participation",
    detail:
      "A defined share of a single venture — for example GlimmerFall TCG or the .shop storefronts — with reporting scoped to that project.",
  },
  {
    title: "Company-level participation",
    detail:
      "A share in Hatake IT or one of its holding entities, discussed with the founder and documented before any capital moves.",
  },
  {
    title: "Revenue-share alternative",
    detail:
      "For investors who prefer a defined-term arrangement over equity, a per-project revenue share can be negotiated instead.",
  },
];

export function addMonths(iso: string, months: number): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const next = new Date(date.getTime());
  next.setMonth(next.getMonth() + months);
  return next.toISOString();
}

export function maturityDate(contributionIso: string): string {
  return addMonths(contributionIso, TERM_MONTHS);
}

export function daysUntil(iso: string): number {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.max(0, Math.ceil((target - Date.now()) / 86_400_000));
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export interface ContributionLike {
  amountEur: number;
  createdAt: string;
}

export interface MaturitySummary {
  principalEur: number;
  upliftEur: number;
  payoutEur: number;
  count: number;
  nextMaturity: string | null;
}

/**
 * Each contribution matures independently. The returned payout is the sum of
 * every contribution's own principal + 10% once its 36-month term has passed.
 */
export function summariseContributions(
  contributions: ContributionLike[]
): MaturitySummary {
  const now = Date.now();
  let principalEur = 0;
  let upliftEur = 0;
  let nextMaturity: string | null = null;

  for (const contribution of contributions) {
    if (!Number.isFinite(contribution.amountEur) || contribution.amountEur <= 0) {
      continue;
    }
    principalEur += contribution.amountEur;
    const maturesAt = maturityDate(contribution.createdAt);
    if (new Date(maturesAt).getTime() <= now) {
      upliftEur += contribution.amountEur * UPLIFT_RATE;
    } else if (
      !nextMaturity ||
      new Date(maturesAt).getTime() < new Date(nextMaturity).getTime()
    ) {
      nextMaturity = maturesAt;
    }
  }

  return {
    principalEur,
    upliftEur,
    payoutEur: principalEur + upliftEur,
    count: contributions.length,
    nextMaturity,
  };
}
