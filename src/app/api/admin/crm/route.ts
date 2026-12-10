import { NextResponse } from "next/server";
import { isRequestAdminAuthorized } from "@/lib/admin-auth";
import { readFallbackStore, writeFallbackStore } from "@/lib/server-store";
import {
  ORDER_STAGES,
  type InventoryItem,
  type OrderStage,
  type PurchaseOrderDraft,
} from "@/data/crm";

function unauthorized() {
  return NextResponse.json({ error: "Admin authorization required." }, { status: 401 });
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function str(value: unknown, max = 240): string {
  return String(value ?? "").trim().slice(0, max);
}

function photos(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => String(entry || ""))
    .filter(
      (entry) =>
        entry.startsWith("/") ||
        entry.startsWith("data:image/") ||
        entry.startsWith("https://") ||
        entry.startsWith("http://")
    )
    .slice(0, 12);
}

export async function GET(req: Request) {
  if (!isRequestAdminAuthorized(req)) return unauthorized();
  const store = readFallbackStore();
  return NextResponse.json({
    orders: store.crmOrders,
    inventory: store.inventory,
  });
}

export async function POST(req: Request) {
  if (!isRequestAdminAuthorized(req)) return unauthorized();
  try {
    const body = await req.json();
    const store = readFallbackStore();

    if (body.type === "inventory") {
      const now = new Date().toISOString();
      const item: InventoryItem = {
        id: `inv-${Date.now().toString(36)}`,
        name: str(body.name, 160) || "Untitled inventory item",
        sku: str(body.sku, 60) || `SKU-${Date.now().toString(36).toUpperCase()}`,
        category: str(body.category, 80) || "Uncategorised",
        location: str(body.location, 120) || "Unassigned",
        quantity: Math.max(0, Math.round(num(body.quantity))),
        unit: str(body.unit, 24) || "unit",
        weightKg: Math.max(0, num(body.weightKg)),
        purchasePriceSek: Math.max(0, Math.round(num(body.purchasePriceSek))),
        b2bPriceSek: Math.max(0, Math.round(num(body.b2bPriceSek))),
        b2cPriceSek: Math.max(0, Math.round(num(body.b2cPriceSek))),
        photos: photos(body.photos),
        updatedAt: now,
      };
      store.inventory = [item, ...store.inventory];
      writeFallbackStore(store);
      return NextResponse.json({ ok: true, item });
    }

    const now = new Date().toISOString();
    const order: PurchaseOrderDraft = {
      id: `po-${Date.now().toString(36)}`,
      title: str(body.title, 160) || "Untitled purchase order",
      supplier: str(body.supplier, 120),
      sku: str(body.sku, 60),
      category: str(body.category, 80) || "General",
      stage: (ORDER_STAGES.includes(body.stage) ? body.stage : "Proposed") as OrderStage,
      quantity: Math.max(0, Math.round(num(body.quantity, 1))),
      purchasePriceSek: Math.max(0, Math.round(num(body.purchasePriceSek))),
      weightKg: Math.max(0, num(body.weightKg)),
      b2bPriceSek: Math.max(0, Math.round(num(body.b2bPriceSek))),
      b2cPriceSek: Math.max(0, Math.round(num(body.b2cPriceSek))),
      notes: str(body.notes, 1200),
      photos: photos(body.photos),
      votes: {},
      createdAt: now,
      updatedAt: now,
    };

    store.crmOrders = [order, ...store.crmOrders];
    writeFallbackStore(store);
    return NextResponse.json({ ok: true, order });
  } catch {
    return NextResponse.json({ error: "Unable to create this record." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!isRequestAdminAuthorized(req)) return unauthorized();
  try {
    const body = await req.json();
    const store = readFallbackStore();

    if (body.type === "vote") {
      const id = str(body.id, 80);
      const voter = str(body.voter, 120) || "admin";
      const vote = body.vote === "down" ? "down" : body.vote === "up" ? "up" : null;

      store.crmOrders = store.crmOrders.map((order) => {
        if (order.id !== id) return order;
        const nextVotes = { ...order.votes };
        if (vote === null || nextVotes[voter] === vote) {
          delete nextVotes[voter];
        } else {
          nextVotes[voter] = vote;
        }
        return { ...order, votes: nextVotes, updatedAt: new Date().toISOString() };
      });
      writeFallbackStore(store);
      return NextResponse.json({ ok: true, orders: store.crmOrders });
    }

    if (body.type === "inventory") {
      const id = str(body.id, 80);
      const patch = body.patch || {};
      store.inventory = store.inventory.map((item) =>
        item.id === id
          ? {
              ...item,
              name: patch.name !== undefined ? str(patch.name, 160) : item.name,
              sku: patch.sku !== undefined ? str(patch.sku, 60) : item.sku,
              category:
                patch.category !== undefined ? str(patch.category, 80) : item.category,
              location:
                patch.location !== undefined ? str(patch.location, 120) : item.location,
              unit: patch.unit !== undefined ? str(patch.unit, 24) : item.unit,
              quantity:
                patch.quantity !== undefined
                  ? Math.max(0, Math.round(num(patch.quantity)))
                  : item.quantity,
              weightKg:
                patch.weightKg !== undefined
                  ? Math.max(0, num(patch.weightKg))
                  : item.weightKg,
              purchasePriceSek:
                patch.purchasePriceSek !== undefined
                  ? Math.max(0, Math.round(num(patch.purchasePriceSek)))
                  : item.purchasePriceSek,
              b2bPriceSek:
                patch.b2bPriceSek !== undefined
                  ? Math.max(0, Math.round(num(patch.b2bPriceSek)))
                  : item.b2bPriceSek,
              b2cPriceSek:
                patch.b2cPriceSek !== undefined
                  ? Math.max(0, Math.round(num(patch.b2cPriceSek)))
                  : item.b2cPriceSek,
              photos: patch.photos !== undefined ? photos(patch.photos) : item.photos,
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      writeFallbackStore(store);
      return NextResponse.json({ ok: true, inventory: store.inventory });
    }

    const id = str(body.id, 80);
    const patch = body.patch || {};
    store.crmOrders = store.crmOrders.map((order) => {
      if (order.id !== id) return order;
      return {
        ...order,
        title: patch.title !== undefined ? str(patch.title, 160) : order.title,
        supplier: patch.supplier !== undefined ? str(patch.supplier, 120) : order.supplier,
        sku: patch.sku !== undefined ? str(patch.sku, 60) : order.sku,
        category:
          patch.category !== undefined ? str(patch.category, 80) : order.category,
        stage: ORDER_STAGES.includes(patch.stage)
          ? (patch.stage as OrderStage)
          : order.stage,
        quantity:
          patch.quantity !== undefined
            ? Math.max(0, Math.round(num(patch.quantity, 1)))
            : order.quantity,
        purchasePriceSek:
          patch.purchasePriceSek !== undefined
            ? Math.max(0, Math.round(num(patch.purchasePriceSek)))
            : order.purchasePriceSek,
        weightKg:
          patch.weightKg !== undefined
            ? Math.max(0, num(patch.weightKg))
            : order.weightKg,
        b2bPriceSek:
          patch.b2bPriceSek !== undefined
            ? Math.max(0, Math.round(num(patch.b2bPriceSek)))
            : order.b2bPriceSek,
        b2cPriceSek:
          patch.b2cPriceSek !== undefined
            ? Math.max(0, Math.round(num(patch.b2cPriceSek)))
            : order.b2cPriceSek,
        notes: patch.notes !== undefined ? str(patch.notes, 1200) : order.notes,
        photos: patch.photos !== undefined ? photos(patch.photos) : order.photos,
        updatedAt: new Date().toISOString(),
      };
    });

    writeFallbackStore(store);
    return NextResponse.json({ ok: true, orders: store.crmOrders });
  } catch {
    return NextResponse.json({ error: "Unable to update this record." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!isRequestAdminAuthorized(req)) return unauthorized();
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type");
    const id = url.searchParams.get("id") || "";
    const store = readFallbackStore();

    if (type === "inventory") {
      store.inventory = store.inventory.filter((item) => item.id !== id);
      writeFallbackStore(store);
      return NextResponse.json({ ok: true, inventory: store.inventory });
    }

    store.crmOrders = store.crmOrders.filter((order) => order.id !== id);
    writeFallbackStore(store);
    return NextResponse.json({ ok: true, orders: store.crmOrders });
  } catch {
    return NextResponse.json({ error: "Unable to delete this record." }, { status: 500 });
  }
}
