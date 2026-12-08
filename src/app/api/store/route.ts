import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { storeProducts } from "@/db/schema";
import {
  INITIAL_STORE_PRODUCTS,
  type StoreCategory,
  type StockStatus,
  type BillingType,
  type StoreProduct,
} from "@/data/store";
import { readFallbackStore, writeFallbackStore } from "@/lib/server-store";
import { isRequestAdminAuthorized } from "@/app/api/admin/verify/route";

export async function GET() {
  try {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(storeProducts)
        .orderBy(desc(storeProducts.createdAt));

      if (rows.length > 0) {
        const dbMap = new Map(
          rows.map((r) => [
            r.slug,
            {
              id: r.slug,
              slug: r.slug,
              name: r.name,
              sku: r.sku,
              category: r.category as StoreCategory,
              priceSek: r.priceSek,
              compareAtPriceSek: r.compareAtPriceSek ?? null,
              billingType: (r.billingType as BillingType) || "one-time",
              stockStatus: (r.stockStatus as StockStatus) || "In Stock",
              deliveryTime: r.deliveryTime,
              badge: r.badge,
              imageUrl: r.imageUrl || "",
              summary: r.summary,
              features: Array.isArray(r.features) ? r.features : [],
              featured: r.featured,
              visible: r.visible,
              updatedAt: r.createdAt.toISOString(),
            } satisfies StoreProduct,
          ])
        );

        const merged: StoreProduct[] = [
          ...Array.from(dbMap.values()),
          ...INITIAL_STORE_PRODUCTS.filter((p) => !dbMap.has(p.slug)),
        ];

        return NextResponse.json({ source: "neon", items: merged });
      }
    }
  } catch {
    // Fallback store below
  }

  const store = readFallbackStore();
  return NextResponse.json({
    source: "fallback",
    items: store.storeProducts,
  });
}

export async function POST(req: Request) {
  if (!isRequestAdminAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized. Admin session required." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawSlug =
      String(body.slug || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `product-${Date.now()}`;

    const priceSek = Math.max(0, Math.round(Number(body.priceSek) || 0));
    const compareRaw =
      body.compareAtPriceSek === null ||
      body.compareAtPriceSek === "" ||
      body.compareAtPriceSek === undefined
        ? null
        : Math.max(0, Math.round(Number(body.compareAtPriceSek) || 0));
    const compareAtPriceSek =
      compareRaw && compareRaw > priceSek ? compareRaw : null;

    const validCategories: StoreCategory[] = [
      "Hardware & Peripherals",
      "Websites & E-Commerce",
      "Logos & Branding",
      "AI & Engineering",
    ];
    const category: StoreCategory = validCategories.includes(body.category)
      ? body.category
      : "Hardware & Peripherals";

    const validStock: StockStatus[] = [
      "In Stock",
      "Limited",
      "Made to Order",
      "Out of Stock",
    ];
    const stockStatus: StockStatus = validStock.includes(body.stockStatus)
      ? body.stockStatus
      : "In Stock";

    const billingType: BillingType =
      body.billingType === "monthly" ? "monthly" : "one-time";

    const sku =
      String(body.sku || "").trim().slice(0, 40) ||
      `HIT-${rawSlug.slice(0, 8).toUpperCase()}`;
    const deliveryTime =
      String(body.deliveryTime || "Instant Digital Delivery")
        .trim()
        .slice(0, 80);
    const badge = String(body.badge || "").trim().slice(0, 40);
    const rawImageUrl = String(body.imageUrl || "").trim();
    const imageUrl =
      rawImageUrl === "" ||
      ((rawImageUrl.startsWith("https://") ||
        rawImageUrl.startsWith("http://") ||
        rawImageUrl.startsWith("/") ||
        rawImageUrl.startsWith("data:image/")) &&
        rawImageUrl.length <= 400000)
        ? rawImageUrl
        : "";
    const summary =
      String(body.summary || "").trim() ||
      `${name} — Engineered by Hatake IT.`;
    const features = Array.isArray(body.features)
      ? body.features
          .map((f: unknown) => String(f).trim())
          .filter(Boolean)
          .slice(0, 10)
      : ["Engineered by Hatake IT", "Full documentation & support"];

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 }
      );
    }

    const product: StoreProduct = {
      id: rawSlug,
      slug: rawSlug,
      name,
      sku,
      category,
      priceSek,
      compareAtPriceSek,
      billingType,
      stockStatus,
      deliveryTime,
      badge,
      imageUrl,
      summary,
      features: features.length ? features : ["Engineered by Hatake IT"],
      featured: Boolean(body.featured),
      visible: body.visible !== undefined ? Boolean(body.visible) : true,
      updatedAt: new Date().toISOString(),
    };

    const db = getDb();
    if (db) {
      try {
        await db
          .insert(storeProducts)
          .values({
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            category: product.category,
            priceSek: product.priceSek,
            compareAtPriceSek: product.compareAtPriceSek,
            billingType: product.billingType,
            stockStatus: product.stockStatus,
            deliveryTime: product.deliveryTime,
            badge: product.badge,
            imageUrl: product.imageUrl || "",
            summary: product.summary,
            features: product.features,
            featured: product.featured,
            visible: product.visible,
          })
          .onConflictDoUpdate({
            target: storeProducts.slug,
            set: {
              name: product.name,
              sku: product.sku,
              category: product.category,
              priceSek: product.priceSek,
              compareAtPriceSek: product.compareAtPriceSek,
              billingType: product.billingType,
              stockStatus: product.stockStatus,
              deliveryTime: product.deliveryTime,
              badge: product.badge,
              imageUrl: product.imageUrl || "",
              summary: product.summary,
              features: product.features,
              featured: product.featured,
              visible: product.visible,
            },
          });
      } catch {
        // Fallback store handles runtime persistence cleanly
      }
    }

    const store = readFallbackStore();
    const exists = store.storeProducts.some((p) => p.slug === product.slug);
    store.storeProducts = exists
      ? store.storeProducts.map((p) =>
          p.slug === product.slug ? product : p
        )
      : [product, ...store.storeProducts];
    writeFallbackStore(store);

    return NextResponse.json({ ok: true, item: product });
  } catch {
    return NextResponse.json(
      { error: "Invalid store product payload." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!isRequestAdminAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized. Admin session required." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Missing product slug" }, { status: 400 });
    }

    const db = getDb();
    if (db) {
      try {
        await db.delete(storeProducts).where(eq(storeProducts.slug, slug));
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    store.storeProducts = store.storeProducts.filter((p) => p.slug !== slug);
    writeFallbackStore(store);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}
