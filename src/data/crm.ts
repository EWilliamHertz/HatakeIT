/** Internal order-planning and inventory models used by the admin CRM tab. */

export type OrderStage = "Proposed" | "Voting" | "Approved" | "Ordered" | "Received";

export const ORDER_STAGES: OrderStage[] = [
  "Proposed",
  "Voting",
  "Approved",
  "Ordered",
  "Received",
];

export interface PurchaseOrderDraft {
  id: string;
  title: string;
  supplier: string;
  sku: string;
  category: string;
  stage: OrderStage;
  quantity: number;
  purchasePriceSek: number;
  weightKg: number;
  b2bPriceSek: number;
  b2cPriceSek: number;
  notes: string;
  /** Uploaded photos — shown as a gallery on the order card. */
  photos: string[];
  /** Voter key → vote. One vote per admin identity. */
  votes: Record<string, "up" | "down">;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  location: string;
  quantity: number;
  unit: string;
  weightKg: number;
  purchasePriceSek: number;
  b2bPriceSek: number;
  b2cPriceSek: number;
  photos: string[];
  updatedAt: string;
}

export function profitB2b(order: { b2bPriceSek: number; purchasePriceSek: number }): number {
  return Math.round(order.b2bPriceSek - order.purchasePriceSek);
}

export function profitB2c(order: { b2cPriceSek: number; purchasePriceSek: number }): number {
  return Math.round(order.b2cPriceSek - order.purchasePriceSek);
}

export function marginPct(priceSek: number, purchasePriceSek: number): number {
  if (!priceSek || priceSek <= 0) return 0;
  return Math.round(((priceSek - purchasePriceSek) / priceSek) * 1000) / 10;
}

export function voteCounts(votes: Record<string, "up" | "down">): {
  up: number;
  down: number;
} {
  let up = 0;
  let down = 0;
  for (const vote of Object.values(votes || {})) {
    if (vote === "up") up += 1;
    if (vote === "down") down += 1;
  }
  return { up, down };
}

export const INITIAL_PURCHASE_ORDERS: PurchaseOrderDraft[] = [
  {
    id: "po-glimmerfall-booster-wave-1",
    title: "GlimmerFall — Fractured Nexus booster box, wave 1",
    supplier: "Nordic Print & Pack AB",
    sku: "GF-BB-W1",
    category: "GlimmerFall sealed product",
    stage: "Voting",
    quantity: 600,
    purchasePriceSek: 640,
    weightKg: 0.72,
    b2bPriceSek: 840,
    b2cPriceSek: 1090,
    notes:
      "First sealed wave for .shop. 36 boxes per case; B2B price assumes full-case B2B orders from hatake.shop.",
    photos: ["/images/glimmerfall/hyper/AWK_H01_hyper_v3.webp"],
    votes: { "env-admin": "up", "studio-ops": "up", "finance": "down" },
    createdAt: "2026-12-02T09:20:00.000Z",
    updatedAt: "2026-12-07T11:05:00.000Z",
  },
  {
    id: "po-starter-deck-restock",
    title: "Starter deck alpha restock — 4 factions",
    supplier: "Nordic Print & Pack AB",
    sku: "GF-SD-A1",
    category: "GlimmerFall sealed product",
    stage: "Approved",
    quantity: 1200,
    purchasePriceSek: 92,
    weightKg: 0.19,
    b2bPriceSek: 135,
    b2cPriceSek: 179,
    notes:
      "Restock of the completed alpha run. Weight is per deck including the printed insert.",
    photos: ["/images/glimmerfall/hyper/AWK_H03_hyper_v3.webp"],
    votes: { "env-admin": "up", "studio-ops": "up" },
    createdAt: "2026-11-28T14:10:00.000Z",
    updatedAt: "2026-12-06T08:45:00.000Z",
  },
  {
    id: "po-storage-nvme",
    title: "NAS NVMe expansion for the RAG stack",
    supplier: "Nordic Compute Partner",
    sku: "HW-NVME-4TB",
    category: "AI & server hardware",
    stage: "Proposed",
    quantity: 8,
    purchasePriceSek: 2340,
    weightKg: 0.12,
    b2bPriceSek: 2890,
    b2cPriceSek: 3490,
    notes:
      "Eight 4 TB drives for the retrieval index and nightly backups. B2C figure is the store price if a surplus unit is resold.",
    photos: ["/images/store/IMG_7119.jpeg"],
    votes: { "env-admin": "up" },
    createdAt: "2026-12-05T16:30:00.000Z",
    updatedAt: "2026-12-05T16:30:00.000Z",
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "inv-gf-booster-wave-1",
    name: "GlimmerFall booster box — Fractured Nexus",
    sku: "GF-BB-W1",
    category: "Sealed TCG",
    location: "Malmö — shelf A2",
    quantity: 420,
    unit: "box",
    weightKg: 0.72,
    purchasePriceSek: 640,
    b2bPriceSek: 840,
    b2cPriceSek: 1090,
    photos: ["/images/glimmerfall/hyper/AWK_H02_hyper_v3.webp"],
    updatedAt: "2026-12-07T11:05:00.000Z",
  },
  {
    id: "inv-starter-decks",
    name: "GlimmerFall starter deck — alpha print",
    sku: "GF-SD-A1",
    category: "Sealed TCG",
    location: "Malmö — shelf A3",
    quantity: 980,
    unit: "deck",
    weightKg: 0.19,
    purchasePriceSek: 92,
    b2bPriceSek: 135,
    b2cPriceSek: 179,
    photos: ["/images/glimmerfall/hyper/AWK_H04_hyper_v3.webp"],
    updatedAt: "2026-12-06T08:45:00.000Z",
  },
  {
    id: "inv-magnetic-keyboard",
    name: "Hatake magnetic cantilever keyboard",
    sku: "HIT-HW-201",
    category: "Hardware & peripherals",
    location: "Malmö — shelf C1",
    quantity: 34,
    unit: "unit",
    weightKg: 0.86,
    purchasePriceSek: 780,
    b2bPriceSek: 1049,
    b2cPriceSek: 1299,
    photos: ["/images/store/IMG_7119.jpeg"],
    updatedAt: "2026-12-04T10:15:00.000Z",
  },
  {
    id: "inv-precision-stylus",
    name: "Hatake precision USB-C stylus",
    sku: "HIT-HW-108",
    category: "Hardware & peripherals",
    location: "Malmö — shelf C1",
    quantity: 61,
    unit: "unit",
    weightKg: 0.04,
    purchasePriceSek: 310,
    b2bPriceSek: 399,
    b2cPriceSek: 499,
    photos: ["/images/store/IMG_7118.jpeg"],
    updatedAt: "2026-12-04T10:15:00.000Z",
  },
];
