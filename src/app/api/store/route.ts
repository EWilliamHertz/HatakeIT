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
import { isRequestAdminAuthorized } from "@/lib/admin-auth";

const FIRESTORE_PROJECT_ID =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "hatakeit";
const FIRESTORE_API_KEY =
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
  "AIzaSyDhTupohhRy801DQTYgaBqUS20bm-spHqQ";

interface FirestoreRestValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreRestValue[] };
}

interface FirestoreRestDocument {
  name: string;
  fields?: Record<string, FirestoreRestValue>;
}

function firestoreText(value?: FirestoreRestValue): string {
  return value?.stringValue ?? "";
}

function firestoreNumber(value?: FirestoreRestValue): number {
  return Number(value?.integerValue ?? value?.doubleValue ?? 0) || 0;
}

function firestoreList(value?: FirestoreRestValue): string[] {
  return (value?.arrayValue?.values ?? [])
    .map((entry) => entry.stringValue ?? "")
    .filter(Boolean);
}

/**
 * Reads the store catalogue straight from Cloud Firestore.
 *
 * Returns null when Firestore is unreachable, its rules still block public
 * reads, or the collection has never been seeded — the caller then falls back
 * to Neon/the runtime store instead of showing an empty shop.
 */
async function readFirestoreCatalogue(): Promise<StoreProduct[] | null> {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents/store_products?pageSize=100&key=${FIRESTORE_API_KEY}`;
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as {
      documents?: FirestoreRestDocument[];
    };
    if (!payload.documents?.length) return null;

    const categories: StoreCategory[] = [
      "Hardware & Peripherals",
      "Websites & E-Commerce",
      "Logos & Branding",
      "AI & Engineering",
    ];
    const stockStatuses: StockStatus[] = [
      "In Stock",
      "Limited",
      "Made to Order",
      "Out of Stock",
    ];

    const items = payload.documents
      .map((document) => {
        const fields = document.fields ?? {};
        const slug =
          firestoreText(fields.slug) || document.name.split("/").pop() || "";
        const imageUrl = firestoreText(fields.imageUrl);
        const galleryUrls = firestoreList(fields.galleryUrls);
        const compareAtPriceSek = firestoreNumber(fields.compareAtPriceSek);
        const category = firestoreText(fields.category) as StoreCategory;
        const stockStatus = firestoreText(fields.stockStatus) as StockStatus;
        const features = firestoreList(fields.features);

        return {
          id: slug,
          slug,
          name: firestoreText(fields.name),
          sku: firestoreText(fields.sku),
          category: categories.includes(category) ? category : categories[0],
          priceSek: firestoreNumber(fields.priceSek),
          compareAtPriceSek: compareAtPriceSek > 0 ? compareAtPriceSek : null,
          billingType:
            firestoreText(fields.billingType) === "monthly"
              ? "monthly"
              : "one-time",
          stockStatus: stockStatuses.includes(stockStatus)
            ? stockStatus
            : "In Stock",
          deliveryTime: firestoreText(fields.deliveryTime),
          badge: firestoreText(fields.badge),
          imageUrl,
          galleryUrls: galleryUrls.length
            ? galleryUrls.slice(0, 8)
            : imageUrl
            ? [imageUrl]
            : [],
          summary: firestoreText(fields.summary),
          features: features.length
            ? features.slice(0, 10)
            : ["Engineered by Hatake IT"],
          featured: fields.featured?.booleanValue === true,
          visible: fields.visible?.booleanValue !== false,
          updatedAt: fields.updatedAt?.timestampValue,
        } satisfies StoreProduct;
      })
      .filter((item) => Boolean(item.slug) && item.name.length >= 2);

    return items.length ? items : null;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    // Cloud Firestore is the admin CMS write target, so read it first and keep
    // the shop in sync with what was saved there. Falls through when Firestore
    // is unreachable or not seeded yet.
    const firestoreItems = await readFirestoreCatalogue();
    if (firestoreItems) {
      return NextResponse.json({ source: "firestore", items: firestoreItems });
    }

    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(storeProducts)
        .orderBy(desc(storeProducts.createdAt));

      // A reachable database is authoritative even when it is empty — an
      // empty result means every product was deleted, not "seed it again".
      {
        // Gallery photos live in the runtime/fallback store because the DB
        // table has no gallery column yet — merge them back in by slug.
        const galleryBySlug = new Map<string, string[]>();
        for (const item of [
          ...INITIAL_STORE_PRODUCTS,
          ...readFallbackStore().storeProducts,
        ]) {
          const list = [...(item.galleryUrls ?? []), item.imageUrl ?? ""].filter(
            Boolean
          );
          galleryBySlug.set(
            item.slug,
            Array.from(new Set(list)).slice(0, 8)
          );
        }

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
              galleryUrls:
                galleryBySlug.get(r.slug) ??
                (r.imageUrl ? [r.imageUrl] : []),
              summary: r.summary,
              features: Array.isArray(r.features) ? r.features : [],
              featured: r.featured,
              visible: r.visible,
              updatedAt: r.createdAt.toISOString(),
            } satisfies StoreProduct,
          ])
        );

        // The database is authoritative: never re-add the starter catalogue
        // here, or every product an admin deleted would return on the next
        // page load.
        return NextResponse.json({
          source: "neon",
          items: Array.from(dbMap.values()),
        });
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
    const galleryUrls: string[] = Array.isArray(body.galleryUrls)
      ? Array.from(
          new Set<string>(
            body.galleryUrls
              .map((raw: unknown) => String(raw || "").trim())
              .filter(
                (raw: string) =>
                  raw.length > 0 &&
                  raw.length <= 400000 &&
                  (raw.startsWith("https://") ||
                    raw.startsWith("http://") ||
                    raw.startsWith("/") ||
                    raw.startsWith("data:image/"))
              )
          )
        ).slice(0, 8)
      : [];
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
      galleryUrls: galleryUrls.length
        ? galleryUrls
        : imageUrl
        ? [imageUrl]
        : [],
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
    let dbDeleteFailed = false;
    if (db) {
      try {
        await db.delete(storeProducts).where(eq(storeProducts.slug, slug));
      } catch {
        // Do not report a clean delete when the row is still in the DB: it
        // would reappear on the next GET.
        dbDeleteFailed = true;
      }
    }

    const store = readFallbackStore();
    store.storeProducts = store.storeProducts.filter((p) => p.slug !== slug);
    writeFallbackStore(store);

    if (dbDeleteFailed) {
      return NextResponse.json(
        {
          error:
            "Removed from this instance, but the database delete failed — the product can return after reload.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}
