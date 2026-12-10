"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Check,
  Package,
  Receipt,
  Save,
  ImagePlus,
} from "lucide-react";
import {
  ImageUploadField,
  uploadOrCompressImage,
} from "@/components/admin/ImageUploadField";
import { ProductGalleryField } from "@/components/admin/ProductGalleryField";
import {
  INITIAL_STORE_PRODUCTS,
  formatSek,
  type StoreCategory,
  type StockStatus,
  type BillingType,
  type StoreProduct,
  type StoreOrder,
} from "@/data/store";
import {
  subscribeFirestoreCollection,
  upsertFirestoreStoreProduct,
  deleteFirestoreDocument,
  updateFirestoreStoreOrderStatus,
} from "@/lib/firebase";

const CATEGORIES: StoreCategory[] = [
  "Hardware & Peripherals",
  "Websites & E-Commerce",
  "Logos & Branding",
  "AI & Engineering",
];

const STOCK_OPTIONS: StockStatus[] = [
  "In Stock",
  "Limited",
  "Made to Order",
  "Out of Stock",
];

export function StoreCmsTab({ firebaseUid }: { firebaseUid: string | null }) {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");
  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(
    null
  );

  // Form Fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState<StoreCategory>(
    "Hardware & Peripherals"
  );
  const [priceSek, setPriceSek] = useState("14900");
  const [compareAtPriceSek, setCompareAtPriceSek] = useState("");
  const [billingType, setBillingType] = useState<BillingType>("one-time");
  const [stockStatus, setStockStatus] = useState<StockStatus>("In Stock");
  const [deliveryTime, setDeliveryTime] = useState("Instant Digital Delivery");
  const [badge, setBadge] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [featuresText, setFeaturesText] = useState(
    "Full Next.js + TypeScript source\nCloud Firestore & Neon DB ready\nVercel Edge deployment guide"
  );
  const [featured, setFeatured] = useState(false);

  const authHeaders = (): HeadersInit => {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (firebaseUid) h["x-firebase-uid"] = firebaseUid;
    return h;
  };

  // Load Store Products + Orders from API
  useEffect(() => {
    fetch("/api/store")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.items)) {
          // Keep an empty catalogue empty after deletions.
          setProducts(data.items);
        }
      })
      .catch(() => {});

    fetch("/api/store/orders", {
      headers: firebaseUid ? { "x-firebase-uid": firebaseUid } : {},
    })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        if (Array.isArray(data.items)) setOrders(data.items);
      })
      .catch(() => {});
  }, [firebaseUid]);

  // Live Firestore Sync when logged in via Firebase
  useEffect(() => {
    if (!firebaseUid) return;
    const unsubProd = subscribeFirestoreCollection<StoreProduct>(
      "store_products",
      (fsItems) => {
        if (!fsItems.length) return;
        setProducts((prev) => {
          const map = new Map(prev.map((p) => [p.slug, p]));
          for (const item of fsItems) {
            map.set(item.slug || item.id, {
              ...item,
              slug: item.slug || item.id,
              galleryUrls:
                Array.isArray(item.galleryUrls) && item.galleryUrls.length
                  ? item.galleryUrls
                  : map.get(item.slug || item.id)?.galleryUrls,
              compareAtPriceSek:
                item.compareAtPriceSek && item.compareAtPriceSek > 0
                  ? item.compareAtPriceSek
                  : null,
            });
          }
          return Array.from(map.values());
        });
      }
    );
    return () => unsubProd();
  }, [firebaseUid]);

  function loadProductToEdit(p: StoreProduct) {
    setConfirmDeleteSlug(null);
    setEditingSlug(p.slug);
    setName(p.name);
    setSku(p.sku);
    setCategory(p.category);
    setPriceSek(String(p.priceSek));
    setCompareAtPriceSek(p.compareAtPriceSek ? String(p.compareAtPriceSek) : "");
    setBillingType(p.billingType);
    setStockStatus(p.stockStatus);
    setDeliveryTime(p.deliveryTime);
    setBadge(p.badge);
    setImageUrl(p.imageUrl || "");
    setGalleryUrls(
      Array.from(
        new Set(
          [...(p.galleryUrls || []), p.imageUrl || ""].filter(Boolean)
        )
      )
    );
    setSummary(p.summary);
    setFeaturesText(p.features.join("\n"));
    setFeatured(p.featured);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingSlug(null);
    setName("");
    setSku("");
    setCategory("Hardware & Peripherals");
    setPriceSek("14900");
    setCompareAtPriceSek("");
    setBillingType("one-time");
    setStockStatus("In Stock");
    setDeliveryTime("Instant Digital Delivery");
    setBadge("");
    setImageUrl("");
    setGalleryUrls([]);
    setSummary("");
    setFeaturesText(
      "Full Next.js + TypeScript source\nCloud Firestore & Neon DB ready\nVercel Edge deployment guide"
    );
    setFeatured(false);
  }

  async function persistProduct(record: StoreProduct, note: string) {
    setSaving(true);
    setStatusBanner("");
    try {
      const apiPromise = fetch("/api/store", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(record),
      }).then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "API save failed");
        return j;
      });

      const fsPromise = firebaseUid
        ? upsertFirestoreStoreProduct(record)
        : Promise.resolve();

      await Promise.allSettled([apiPromise, fsPromise]);

      setProducts((prev) => {
        const exists = prev.some((p) => p.slug === record.slug);
        return exists
          ? prev.map((p) => (p.slug === record.slug ? record : p))
          : [record, ...prev];
      });
      setStatusBanner(note);
    } finally {
      setSaving(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const slug =
      editingSlug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `product-${Date.now()}`;

    const parsedPrice = Math.max(0, Math.round(Number(priceSek) || 0));
    const parsedCompare = compareAtPriceSek
      ? Math.max(0, Math.round(Number(compareAtPriceSek) || 0))
      : null;

    const existing = products.find((p) => p.slug === slug);
    const features = featuresText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const record: StoreProduct = {
      id: slug,
      slug,
      name: name.trim(),
      sku: sku.trim() || `HIT-${slug.slice(0, 6).toUpperCase()}`,
      category,
      priceSek: parsedPrice,
      compareAtPriceSek:
        parsedCompare && parsedCompare > parsedPrice ? parsedCompare : null,
      billingType,
      stockStatus,
      deliveryTime: deliveryTime.trim() || "Instant Digital Delivery",
      badge: badge.trim(),
      imageUrl: imageUrl.trim(),
      galleryUrls: Array.from(
        new Set([...galleryUrls, imageUrl.trim()].filter(Boolean))
      ).slice(0, 8),
      summary:
        summary.trim() || `${name.trim()} — Engineered by Hatake IT.`,
      features: features.length ? features : ["Engineered by Hatake IT"],
      featured,
      visible: existing ? existing.visible : true,
    };

    await persistProduct(
      record,
      editingSlug
        ? `Saved updates for [${record.name}] (${formatSek(record.priceSek)}).`
        : `Published [${record.name}] at ${formatSek(record.priceSek)}.`
    );
    resetForm();
  }

  async function handleQuickPriceSave(product: StoreProduct) {
    const raw = quickPrices[product.slug];
    if (raw === undefined) return;
    const nextPrice = Math.max(0, Math.round(Number(raw) || 0));
    const updated: StoreProduct = {
      ...product,
      priceSek: nextPrice,
      compareAtPriceSek:
        product.compareAtPriceSek && product.compareAtPriceSek > nextPrice
          ? product.compareAtPriceSek
          : null,
    };
    await persistProduct(
      updated,
      `Updated price for [${product.name}] to ${formatSek(nextPrice)}.`
    );
  }

  async function handleDeleteProduct(slug: string, productName: string) {
    setConfirmDeleteSlug(null);
    setProducts((prev) => prev.filter((p) => p.slug !== slug));
    const [apiResult] = await Promise.allSettled([
      fetch(`/api/store?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
        headers: authHeaders(),
      }).then(async (r) => {
        if (!r.ok) {
          const j = (await r.json().catch(() => ({}))) as { error?: string };
          throw new Error(j.error || "Store delete failed.");
        }
      }),
      firebaseUid
        ? deleteFirestoreDocument("store_products", slug)
        : Promise.resolve(),
    ]);

    if (apiResult.status === "rejected") {
      setStatusBanner(
        `Could not fully remove [${productName}]: ${
          apiResult.reason instanceof Error
            ? apiResult.reason.message
            : "store delete failed"
        }`
      );
      return;
    }
    setStatusBanner(`Removed [${productName}] from store catalog.`);
  }

  async function handleOrderStatus(
    orderId: string,
    status: StoreOrder["status"]
  ) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    await Promise.allSettled([
      fetch("/api/store/orders", {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ id: orderId, status }),
      }),
      firebaseUid
        ? updateFirestoreStoreOrderStatus(orderId, status)
        : Promise.resolve(),
    ]);
  }

  /**
   * The catalogue the live site reads lives in Firestore, so a price change in
   * code does not reach customers until it is pushed up. This writes every
   * built-in product (prices, copy, the website audit) into Firestore once.
   */
  async function applyCatalogueDefaults() {
    if (!firebaseUid) {
      setStatusBanner(
        "Sign in with Firebase (Google or email) to write the catalogue to Firestore."
      );
      return;
    }
    if (
      !window.confirm(
        "Write the current code defaults (prices, copy, the website audit) over every built-in product in Firestore? Any manual edits to those six products are replaced."
      )
    ) {
      return;
    }
    setSaving(true);
    setStatusBanner("");
    try {
      for (const product of INITIAL_STORE_PRODUCTS) {
        await upsertFirestoreStoreProduct({
          id: product.slug,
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
          imageUrl: product.imageUrl,
          galleryUrls: product.galleryUrls,
          summary: product.summary,
          features: product.features,
          featured: product.featured,
          visible: product.visible,
        });
      }
      setStatusBanner(
        `Catalogue defaults applied to ${INITIAL_STORE_PRODUCTS.length} products. The public store now shows the new prices and the website audit.`
      );
    } catch (err) {
      setStatusBanner(
        err instanceof Error ? err.message : "Could not write the catalogue."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Product Creation / Edit Form */}
      <form onSubmit={handleFormSubmit} className="nordic-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
              Nordic Store CMS // SEK Pricing &amp; Inventory
            </span>
            <h2 className="font-display text-xl font-bold text-white">
              {editingSlug
                ? `Editing Product: ${name || editingSlug}`
                : "Add New Store Product (SEK)"}
            </h2>
          </div>

          {editingSlug ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 py-1.5 font-mono text-xs text-slate-300 hover:text-white"
            >
              Cancel Edit
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => void applyCatalogueDefaults()}
            disabled={saving}
            className="rounded-xl border border-[#F2A900]/40 bg-[#F2A900]/10 px-3.5 py-1.5 font-mono text-xs text-[#F7DA8A] transition-colors hover:border-[#F2C24A] hover:text-white disabled:opacity-50"
          >
            Apply catalogue defaults
          </button>
        </div>

        {statusBanner ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-200">
            <Check className="h-4 w-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs text-sky-300">
              Product Title *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Autonomous RAG Copilot Turnkey"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              SKU Code
            </label>
            <input
              type="text"
              maxLength={40}
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="HIT-AI-500"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 font-mono text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
        </div>

        {/* SEK Pricing + Billing + Category */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="block font-mono text-xs text-cyan-300">
              Price in SEK (Exkl. moms) *
            </label>
            <input
              type="number"
              required
              min={0}
              step={1}
              value={priceSek}
              onChange={(e) => setPriceSek(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-cyan-300/40 bg-[#050B14] px-3.5 font-mono text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Compare-At SEK (Optional)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={compareAtPriceSek}
              onChange={(e) => setCompareAtPriceSek(e.target.value)}
              placeholder="e.g. 19900"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 font-mono text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Billing Cycle
            </label>
            <select
              value={billingType}
              onChange={(e) => setBillingType(e.target.value as BillingType)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            >
              <option value="one-time">One-Time (Engångs)</option>
              <option value="monthly">Monthly (/ mån)</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as StoreCategory)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stock, Delivery, Badge */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Stock Status
            </label>
            <select
              value={stockStatus}
              onChange={(e) => setStockStatus(e.target.value as StockStatus)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            >
              {STOCK_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Delivery Estimate
            </label>
            <input
              type="text"
              maxLength={80}
              value={deliveryTime}
              onChange={(e) => setDeliveryTime(e.target.value)}
              placeholder="Instant Digital Delivery"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Highlight Badge (Optional)
            </label>
            <input
              type="text"
              maxLength={40}
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Bestseller / New"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
        </div>

        {/* Product Cover Photo Upload */}
        <ImageUploadField
          label="Product Cover Photo (Shown on /store cards & detail modal)"
          value={imageUrl}
          onChange={setImageUrl}
        />

        <ProductGalleryField
          value={galleryUrls}
          onChange={setGalleryUrls}
          cover={imageUrl.trim()}
          onMakeCover={setImageUrl}
        />

        {/* Summary & Features */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Product Description *
            </label>
            <textarea
              required
              minLength={10}
              maxLength={600}
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Clear description of what the buyer receives..."
              className="mt-1.5 w-full rounded-xl border border-sky-400/25 bg-[#050B14] p-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Included Deliverables (One bullet per line)
            </label>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-sky-400/25 bg-[#050B14] p-3.5 font-mono text-xs text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
          <label className="inline-flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-cyan-400"
            />
            <span>Pin as Featured Product at top of Store</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-ice-sm"
          >
            <Plus className="h-4 w-4" />
            <span>
              {saving
                ? "Saving..."
                : editingSlug
                ? "Save Product & SEK Price"
                : "Publish Product to Store"}
            </span>
          </button>
        </div>
      </form>

      {/* Catalog Quick-Price & Stock Manager */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2 text-cyan-300">
          <Package className="h-4 w-4" />
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest">
            Live Store Products &amp; Quick SEK Price Editor ({products.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {products.map((prod) => {
            const draftPrice =
              quickPrices[prod.slug] !== undefined
                ? quickPrices[prod.slug]
                : String(prod.priceSek);

            return (
              <div
                key={prod.slug}
                className={`nordic-card flex flex-col justify-between p-5 ${
                  !prod.visible ? "opacity-55" : ""
                }`}
              >
                <div>
                  {prod.imageUrl ? (
                    <div className="mb-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-cyan-300">
                        {prod.category} • {prod.sku}
                      </span>
                      <h4 className="font-display text-base font-bold text-white">
                        {prod.name}
                      </h4>
                    </div>
                    <span className="rounded-md border border-sky-400/20 bg-[#050B14] px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                      {prod.stockStatus}
                    </span>
                  </div>

                  {/* Quick Inline SEK Price Update Row */}
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-sky-400/20 bg-[#050B14]/85 p-2.5">
                    <span className="font-mono text-xs text-slate-400 pl-1">
                      SEK:
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={draftPrice}
                      onChange={(e) =>
                        setQuickPrices((prev) => ({
                          ...prev,
                          [prod.slug]: e.target.value,
                        }))
                      }
                      aria-label={`SEK price for ${prod.name}`}
                      className="min-h-[36px] w-28 rounded-lg border border-sky-400/25 bg-[#0B192C] px-2.5 font-mono text-xs text-white focus:border-cyan-300 focus:outline-none"
                    />
                    <span className="font-mono text-xs text-slate-400">
                      kr {prod.billingType === "monthly" ? "/ mån" : "exkl."}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickPriceSave(prod)}
                      className="ml-auto inline-flex items-center gap-1 rounded-lg border border-cyan-300/50 bg-sky-500/20 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-sky-500/35 hover:text-white"
                    >
                      <Save className="h-3 w-3" />
                      Update
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sky-400/15 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      persistProduct(
                        { ...prod, visible: !prod.visible },
                        `Visibility updated for [${prod.name}].`
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                      prod.visible
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-600 bg-[#050B14] text-slate-400"
                    }`}
                  >
                    {prod.visible ? (
                      <>
                        <Eye className="h-3 w-3" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Hidden
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-300/35 bg-sky-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-sky-500/30">
                      <ImagePlus className="h-3 w-3" />
                      <span>{prod.imageUrl ? "Change Photo" : "Add Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          try {
                            const uploaded = await uploadOrCompressImage(
                              file,
                              "store"
                            );
                            const existingGallery = Array.isArray(
                              prod.galleryUrls
                            )
                              ? prod.galleryUrls
                              : prod.imageUrl
                              ? [prod.imageUrl]
                              : [];
                            const nextGallery = Array.from(
                              new Set([uploaded, ...existingGallery])
                            ).slice(0, 6);
                            await persistProduct(
                              {
                                ...prod,
                                imageUrl: uploaded,
                                galleryUrls: nextGallery,
                              },
                              `Uploaded photo for [${prod.name}].`
                            );
                          } catch {
                            setStatusBanner("Photo compression failed. Try another image.");
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => loadProductToEdit(prod)}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-400/25 bg-[#050B14] px-3 py-1 font-mono text-[11px] text-sky-200 hover:border-cyan-300 hover:text-white"
                    >
                      <Pencil className="h-3 w-3" />
                      Full Edit
                    </button>
                    {confirmDeleteSlug === prod.slug ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProduct(prod.slug, prod.name)
                          }
                          aria-label={`Confirm delete ${prod.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-400 bg-rose-500/25 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-rose-100 hover:bg-rose-500/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlug(null)}
                          className="inline-flex items-center rounded-lg border border-sky-400/25 bg-[#050B14] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 hover:text-white"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlug(prod.slug)}
                        aria-label={`Delete ${prod.name}`}
                        title="Delete product"
                        className="inline-flex items-center justify-center rounded-lg border border-rose-400/25 bg-[#050B14] p-1.5 text-rose-300 hover:border-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Incoming SEK Store Orders */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2 text-cyan-300">
          <Receipt className="h-4 w-4" />
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest">
            Incoming SEK Store Orders ({orders.length})
          </h3>
        </div>

        {orders.length === 0 ? (
          <div className="nordic-card p-6 text-xs text-slate-400">
            No store orders placed yet. Orders submitted via the `/store` SEK
            checkout drawer appear here automatically.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => (
              <div key={ord.id} className="nordic-card p-5 space-y-3">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-xs text-cyan-300">
                      {ord.orderNumber} • {ord.customerName} (
                      {ord.customerEmail})
                    </span>
                    {ord.company ? (
                      <p className="font-mono text-[11px] text-slate-400">
                        Company: {ord.company}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      ["New", "Processing", "Fulfilled"] as StoreOrder["status"][]
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleOrderStatus(ord.id, st)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                          ord.status === st
                            ? "border-cyan-300 bg-sky-500/25 text-white"
                            : "border-sky-400/15 bg-[#050B14] text-slate-400"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-sky-400/15 bg-[#050B14]/80 p-3 font-mono text-xs text-slate-200 space-y-1">
                  {ord.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex justify-between gap-2"
                    >
                      <span>
                        {item.quantity}x {item.name} ({item.sku})
                      </span>
                      <span>
                        {formatSek(item.unitPriceSek * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-sky-400/15 pt-1.5 font-bold text-cyan-300">
                    <span>Total inkl. 25% moms</span>
                    <span>{formatSek(ord.totalSek)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
