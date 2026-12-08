import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { storeOrders } from "@/db/schema";
import type { StoreOrder, StoreOrderItem } from "@/data/store";
import { readFallbackStore, writeFallbackStore } from "@/lib/server-store";
import { isRequestAdminAuthorized } from "@/app/api/admin/verify/route";

export async function GET(req: Request) {
  if (!isRequestAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(storeOrders)
        .orderBy(desc(storeOrders.createdAt));

      return NextResponse.json({
        source: "neon",
        items: rows.map((r) => ({
          id: String(r.id),
          orderNumber: r.orderNumber,
          customerName: r.customerName,
          customerEmail: r.customerEmail,
          company: r.company || "",
          notes: r.notes || "",
          items: Array.isArray(r.items) ? r.items : [],
          subtotalSek: r.subtotalSek,
          vatSek: r.vatSek,
          totalSek: r.totalSek,
          status: r.status as StoreOrder["status"],
          createdAt: r.createdAt.toISOString(),
        })),
      });
    }
  } catch {
    // Fallback below
  }

  const store = readFallbackStore();
  return NextResponse.json({
    source: "fallback",
    items: store.storeOrders,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim();
    const company = String(body.company || "").trim().slice(0, 120);
    const notes = String(body.notes || "").trim().slice(0, 1000);
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (
      customerName.length < 2 ||
      !customerEmail.includes("@") ||
      rawItems.length === 0
    ) {
      return NextResponse.json(
        { error: "Please complete customer contact details and cart items." },
        { status: 400 }
      );
    }

    const items: StoreOrderItem[] = rawItems
      .map((i: Record<string, unknown>) => ({
        productId: String(i.productId || ""),
        sku: String(i.sku || ""),
        name: String(i.name || ""),
        unitPriceSek: Math.max(0, Math.round(Number(i.unitPriceSek) || 0)),
        quantity: Math.min(99, Math.max(1, Math.round(Number(i.quantity) || 1))),
        billingType: (i.billingType === "monthly" ? "monthly" : "one-time") as
          | "one-time"
          | "monthly",
      }))
      .filter((i: StoreOrderItem) => i.name && i.quantity > 0);

    const subtotalSek = items.reduce(
      (sum, item) => sum + item.unitPriceSek * item.quantity,
      0
    );
    const vatSek = Math.round(subtotalSek * 0.25); // 25% Swedish moms
    const totalSek = subtotalSek + vatSek;
    const orderNumber = `HIT-SEK-${Date.now().toString().slice(-6)}`;

    const db = getDb();
    if (db) {
      try {
        const [inserted] = await db
          .insert(storeOrders)
          .values({
            orderNumber,
            customerName,
            customerEmail,
            company,
            notes,
            items,
            subtotalSek,
            vatSek,
            totalSek,
            status: "New",
          })
          .returning();

        return NextResponse.json({
          ok: true,
          source: "neon",
          item: {
            ...inserted,
            id: String(inserted.id),
            createdAt: inserted.createdAt.toISOString(),
          },
        });
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    const order: StoreOrder = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerName,
      customerEmail,
      company,
      notes,
      items,
      subtotalSek,
      vatSek,
      totalSek,
      status: "New",
      createdAt: new Date().toISOString(),
    };
    store.storeOrders = [order, ...store.storeOrders];
    writeFallbackStore(store);

    return NextResponse.json({ ok: true, source: "fallback", item: order });
  } catch {
    return NextResponse.json(
      { error: "Unable to place order." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!isRequestAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, status } = await req.json();
    if (!id || !["New", "Processing", "Fulfilled"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const db = getDb();
    if (db && /^\d+$/.test(String(id))) {
      try {
        await db
          .update(storeOrders)
          .set({ status })
          .where(eq(storeOrders.id, Number(id)));
        return NextResponse.json({ ok: true, source: "neon" });
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    store.storeOrders = store.storeOrders.map((o) =>
      o.id === String(id) ? { ...o, status } : o
    );
    writeFallbackStore(store);
    return NextResponse.json({ ok: true, source: "fallback" });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}
