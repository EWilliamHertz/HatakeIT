import fs from "fs";
import path from "path";
import os from "os";
import {
  INITIAL_PORTFOLIO_PROJECTS,
  type PortfolioProject,
} from "@/data/portfolio";
import {
  INITIAL_STORE_PRODUCTS,
  type StoreProduct,
  type StoreOrder,
} from "@/data/store";
import {
  DONOR_WALL,
  UPLIFT_RATE,
  addMonths,
  TERM_MONTHS,
  type ContributionKind,
  type DonorWallEntry,
} from "@/data/investor";
import {
  INITIAL_INVENTORY,
  INITIAL_PURCHASE_ORDERS,
  type InventoryItem,
  type PurchaseOrderDraft,
} from "@/data/crm";

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  serviceCategory: string;
  budgetRange: string;
  timeline: string;
  details: string;
  status: "New" | "In Review" | "Completed";
  createdAt: string;
}

export interface StoredFeedback {
  id: string;
  rating: number;
  projectRef: string;
  category: string;
  message: string;
  status: "New" | "In Review" | "Completed";
  createdAt: string;
}

export interface StoredContribution {
  id: string;
  reference: string;
  kind: ContributionKind;
  name: string;
  email: string;
  amountEur: number;
  vehicle: string;
  anonymous: boolean;
  message: string;
  status: "Pledged" | "Pending" | "Paid" | "Matured" | "Cancelled";
  stripeSessionId: string;
  createdAt: string;
  /** Every contribution carries its own 36-month clock. */
  maturityAt: string;
  /** Initial investment + 10%, only payable at maturity. */
  payoutEur: number;
}

interface FallbackState {
  inquiries: StoredInquiry[];
  feedback: StoredFeedback[];
  portfolio: PortfolioProject[];
  storeProducts: StoreProduct[];
  storeOrders: StoreOrder[];
  contributions: StoredContribution[];
  donors: DonorWallEntry[];
  crmOrders: PurchaseOrderDraft[];
  inventory: InventoryItem[];
}

/**
 * NOTE: os.tmpdir() is ephemeral on App Hosting / Cloud Run — it is cleared on
 * deploy and whenever the instance scales to zero. This file is a last-resort
 * read-through for local development only; Firestore and Neon are the durable
 * stores. Anything written here must be treated as disposable.
 */
const STORE_FILE = path.join(os.tmpdir(), "hatake-it-runtime-store-v2.json");

function defaultState(): FallbackState {
  return {
    // Never seed this inbox: a fabricated lead in the admin console is
    // indistinguishable from a real one and hides the arrival of actual work.
    inquiries: [],
    feedback: [],
    portfolio: INITIAL_PORTFOLIO_PROJECTS,
    storeProducts: INITIAL_STORE_PRODUCTS,
    storeOrders: [],
    contributions: [],
    donors: DONOR_WALL,
    crmOrders: INITIAL_PURCHASE_ORDERS,
    inventory: INITIAL_INVENTORY,
  };
}

export function buildContributionRecord(input: {
  kind: ContributionKind;
  name: string;
  email: string;
  amountEur: number;
  vehicle: string;
  anonymous: boolean;
  message: string;
}): StoredContribution {
  const now = new Date().toISOString();
  const stamp = now.replace(/[-:.TZ]/g, "").slice(0, 14);
  const prefix =
    input.kind === "donation"
      ? "HIT-DON"
      : input.kind === "ownership"
      ? "HIT-OWN"
      : "HIT-INV";
  const amountEur = Math.max(0, Math.round(input.amountEur * 100) / 100);

  return {
    id: `${prefix}-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    reference: `${prefix}-2026-${stamp.slice(4, 12)}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`,
    kind: input.kind,
    name: input.name,
    email: input.email,
    amountEur,
    vehicle: input.vehicle,
    anonymous: input.anonymous,
    message: input.message,
    status: input.kind === "ownership" ? "Pledged" : "Pending",
    stripeSessionId: "",
    createdAt: now,
    maturityAt:
      input.kind === "investment" ? addMonths(now, TERM_MONTHS) : "",
    payoutEur:
      input.kind === "investment"
        ? Math.round(amountEur * (1 + UPLIFT_RATE) * 100) / 100
        : 0,
  };
}

export function readFallbackStore(): FallbackState {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      const initial = defaultState();
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const raw = fs.readFileSync(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<FallbackState>;
    const seeded = defaultState();
    // A missing product list means this runtime file predates the catalogue.
    // Seed it once and write it back, so a deleted product can never be
    // resurrected from the starter constants on the next read.
    const needsProductSeed = !Array.isArray(parsed.storeProducts);
    const state: FallbackState = {
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : seeded.inquiries,
      feedback: Array.isArray(parsed.feedback)
        ? parsed.feedback
        : seeded.feedback,
      portfolio:
        Array.isArray(parsed.portfolio) && parsed.portfolio.length > 0
          ? parsed.portfolio
          : INITIAL_PORTFOLIO_PROJECTS,
      // An empty array means the admin deleted everything — keep it empty
      // instead of silently restoring the starter catalogue.
      storeProducts: Array.isArray(parsed.storeProducts)
        ? parsed.storeProducts
        : INITIAL_STORE_PRODUCTS,
      storeOrders: Array.isArray(parsed.storeOrders) ? parsed.storeOrders : [],
      contributions: Array.isArray(parsed.contributions)
        ? parsed.contributions
        : [],
      donors:
        Array.isArray(parsed.donors) && parsed.donors.length > 0
          ? parsed.donors
          : DONOR_WALL,
      crmOrders:
        Array.isArray(parsed.crmOrders) && parsed.crmOrders.length > 0
          ? parsed.crmOrders
          : INITIAL_PURCHASE_ORDERS,
      inventory:
        Array.isArray(parsed.inventory) && parsed.inventory.length > 0
          ? parsed.inventory
          : INITIAL_INVENTORY,
    };

    if (needsProductSeed) writeFallbackStore(state);

    return state;
  } catch {
    return defaultState();
  }
}

export function writeFallbackStore(next: FallbackState): void {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // Ephemeral container fallback
  }
}
