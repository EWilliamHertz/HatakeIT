import { INITIAL_STORE_PRODUCTS, formatSek } from "./store";

/**
 * One place for every number the pricing page shows. Service prices are read
 * from the store catalogue rather than repeated, so a price change in
 * src/data/store.ts moves the pricing page with it.
 */
export type PriceUnit = "one-time" | "monthly" | "hourly" | "daily";

export interface PricingPlan {
  id: string;
  priceSek: number;
  unit: PriceUnit;
  deliveryTime: string;
  /** Store product this plan can be bought from, when one exists. */
  productId?: string;
  highlight?: boolean;
}

function storePrice(productId: string): number {
  const product = INITIAL_STORE_PRODUCTS.find((item) => item.id === productId);
  if (!product) {
    throw new Error(`Pricing plan references unknown store product: ${productId}`);
  }
  return product.priceSek;
}

/** Fixed-scope builds, priced identically to the store. */
export const SERVICE_PLANS: PricingPlan[] = [
  {
    id: "audit",
    priceSek: storePrice("website-audit-fixed"),
    unit: "one-time",
    deliveryTime: "5 business days",
    productId: "website-audit-fixed",
  },
  {
    id: "landing",
    priceSek: storePrice("customized-website-development"),
    unit: "one-time",
    deliveryTime: "3–7 business days",
    productId: "customized-website-development",
    highlight: true,
  },
  {
    id: "storefront",
    priceSek: storePrice("ecommerce-website-development"),
    unit: "one-time",
    deliveryTime: "5–10 business days",
    productId: "ecommerce-website-development",
  },
];

/** Monthly care retainers — the recurring side of the business. */
export const CARE_PLANS: PricingPlan[] = [
  {
    id: "care-basic",
    priceSek: 249,
    unit: "monthly",
    deliveryTime: "starts within 2 business days",
  },
  {
    id: "care-studio",
    priceSek: 549,
    unit: "monthly",
    deliveryTime: "starts within 2 business days",
    highlight: true,
  },
  {
    id: "care-partner",
    priceSek: 1290,
    unit: "monthly",
    deliveryTime: "starts within 1 business day",
  },
];

/** Time-based work, for everything the fixed scopes do not cover. */
export const HOURLY_PLANS: PricingPlan[] = [
  { id: "hourly", priceSek: 690, unit: "hourly", deliveryTime: "booked in 2-hour blocks" },
  { id: "day-rate", priceSek: 4800, unit: "daily", deliveryTime: "8 hours, booked in advance" },
];

/** Hardware in the same order the questionnaire priced it. */
export const HARDWARE_PLAN_IDS = [
  "hatake-magnetic-cantilever-keyboard",
  "hatake-precision-stylus",
  "hatake-silent-bluetooth-mouse",
];

export function hardwareLine(productId: string): { name: string; priceSek: number } | null {
  const product = INITIAL_STORE_PRODUCTS.find((item) => item.id === productId);
  return product ? { name: product.name, priceSek: product.priceSek } : null;
}

export function planPrice(plan: Pick<PricingPlan, "priceSek">): string {
  return formatSek(plan.priceSek);
}

/** All published prices are shown including 25% Swedish VAT. */
export const VAT_RATE = 0.25;
