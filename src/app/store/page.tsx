"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { onAuthStateChanged } from "firebase/auth";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Search,
  X,
  Lock,
  Sparkles,
  Clock,
  Tag,
  ArrowRight,
} from "lucide-react";
import {
  INITIAL_STORE_PRODUCTS,
  STORE_CATEGORIES,
  formatSek,
  type StoreCategory,
  type StoreProduct,
  type StoreOrderItem,
} from "@/data/store";
import {
  auth,
  subscribeFirestoreCollection,
  createFirestoreStoreOrder,
} from "@/lib/firebase";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";

const CART_STORAGE_KEY = "hatake_it_sek_cart_v1";

export default function StorePage() {
  const [products, setProducts] = useState<StoreProduct[]>(
    INITIAL_STORE_PRODUCTS
  );
  const [activeCategory, setActiveCategory] = useState<"All" | StoreCategory>(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );
  const [includeVat, setIncludeVat] = useState(false);

  // Cart & Modals
  const [cart, setCart] = useState<StoreOrderItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(
    null
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [selectedProduct]);

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProduct(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Freeze the page behind the dialog so only the modal body scrolls
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedProduct]);

  // Checkout state
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [completedOrderRef, setCompletedOrderRef] = useState<string | null>(
    null
  );

  // Load products from API
  useEffect(() => {
    let active = true;
    fetch("/api/store")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setProducts(data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Merge live Cloud Firestore overrides when authenticated
  useEffect(() => {
    let unsubFs: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubFs) {
        unsubFs();
        unsubFs = null;
      }
      if (user) {
        unsubFs = subscribeFirestoreCollection<StoreProduct>(
          "store_products",
          (fsItems) => {
            if (!fsItems.length) return;
            setProducts((prev) => {
              const map = new Map(prev.map((p) => [p.slug, p]));
              for (const item of fsItems) {
                map.set(item.slug || item.id, {
                  ...item,
                  slug: item.slug || item.id,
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
      }
    });
    return () => {
      unsubAuth();
      if (unsubFs) unsubFs();
    };
  }, []);

  // Load persisted cart
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Ignore parse issue
    }
  }, []);

  const persistCart = (next: StoreOrderItem[]) => {
    setCart(next);
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage limit
    }
  };

  const addToCart = (product: StoreProduct) => {
    if (product.stockStatus === "Out of Stock") return;
    setCompletedOrderRef(null);
    const existing = cart.find((item) => item.productId === product.slug);
    const next = existing
      ? cart.map((item) =>
          item.productId === product.slug
            ? {
                ...item,
                unitPriceSek: product.priceSek,
                quantity: Math.min(99, item.quantity + 1),
              }
            : item
        )
      : [
          ...cart,
          {
            productId: product.slug,
            sku: product.sku,
            name: product.name,
            unitPriceSek: product.priceSek,
            quantity: 1,
            billingType: product.billingType,
          },
        ];
    persistCart(next);
    setCartOpen(true);
  };

  const updateCartQty = (productId: string, delta: number) => {
    const next = cart
      .map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    persistCart(next);
  };

  const displayPrice = (sekExVat: number) =>
    includeVat ? Math.round(sekExVat * 1.25) : sekExVat;

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (!p.visible) return false;
      if (activeCategory !== "All" && p.category !== activeCategory)
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-asc") return a.priceSek - b.priceSek;
      if (sortBy === "price-desc") return b.priceSek - a.priceSek;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return 0;
    });
  }, [products, activeCategory, searchQuery, sortBy]);

  const cartItemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalSek = cart.reduce(
    (sum, i) => sum + i.unitPriceSek * i.quantity,
    0
  );
  const vatSek = Math.round(subtotalSek * 0.25);
  const totalSek = subtotalSek + vatSek;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!cart.length) return;
    setOrderError("");
    setSubmittingOrder(true);

    try {
      const apiRes = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          company,
          notes,
          items: cart,
        }),
      });
      const json = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(json.error || "Unable to complete order.");
      }

      const orderNumber: string =
        json.item?.orderNumber || `HIT-SEK-${Date.now().toString().slice(-6)}`;

      // Sync non-blocking backup copy to Cloud Firestore (`hatakeit`)
      createFirestoreStoreOrder({
        orderNumber,
        customerName,
        customerEmail,
        company,
        notes,
        itemSummary: cart
          .map((i) => `${i.quantity}x ${i.name} (${formatSek(i.unitPriceSek)})`)
          .join("; "),
        itemCount: cartItemCount,
        subtotalSek,
        vatSek,
        totalSek,
      }).catch(() => {});

      setCompletedOrderRef(orderNumber);
      persistCart([]);
      setCustomerName("");
      setCustomerEmail("");
      setCompany("");
      setNotes("");
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : "Order transmission failed."
      );
    } finally {
      setSubmittingOrder(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Store Header + VAT & Cart Bar */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <SectionEyebrow
              tag="Hatake IT Nordic Store"
              code="PRICING IN SEK (KR)"
            />
            <Link
              href="/admin?tab=store"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/20 bg-[#0B192C]/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300 transition-colors hover:border-cyan-300/50 hover:text-cyan-200"
            >
              <Lock className="h-3 w-3 text-cyan-300" />
              <span>Admin Product &amp; SEK Manager</span>
            </Link>
          </div>

          <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
            Nordic Hardware, Peripherals &amp; Custom Web Builds.
          </h1>
          <p className="text-base leading-relaxed text-slate-300/90 sm:text-lg">
            Physical tech hardware, precision peripherals, custom websites,
            e-commerce storefronts, and brand logos — priced in{" "}
            <span className="font-mono text-cyan-300">SEK</span> with fast
            Swedish &amp; EU delivery.
          </p>
        </div>

        {/* VAT Toggle + Cart Trigger */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-sky-400/25 bg-[#0B192C]/80 p-1">
            <button
              type="button"
              onClick={() => setIncludeVat(false)}
              className={`rounded-lg px-3 py-2 font-mono text-xs transition-all ${
                !includeVat
                  ? "border border-cyan-300/50 bg-sky-500/25 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Exkl. moms
            </button>
            <button
              type="button"
              onClick={() => setIncludeVat(true)}
              className={`rounded-lg px-3 py-2 font-mono text-xs transition-all ${
                includeVat
                  ? "border border-cyan-300/50 bg-sky-500/25 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Inkl. 25% moms
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-ice-sm transition-all hover:shadow-ice-md"
          >
            <ShoppingBag className="h-4 w-4 text-cyan-300" />
            <span>Cart</span>
            <span className="rounded-full bg-cyan-300 px-2 py-0.5 font-mono text-[11px] font-bold text-[#050B14]">
              {cartItemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Fulfilment & purchase terms — removes the price-is-a-risk problem */}
      <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Leverans", value: "1–3 dagar från svenskt lager" },
          { label: "Moms", value: "25% — växla exkl./inkl. ovan" },
          { label: "Retur", value: "14 dagars ångerrätt på lagerförda varor" },
          { label: "Support", value: "hello@hatake.it · svar inom 1 arbetsdag" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-start gap-2.5 rounded-xl border border-sky-400/15 bg-[#050B14]/70 px-3.5 py-3"
          >
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-200">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Sort + Category Filter Strip */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {STORE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative min-h-[40px] shrink-0 rounded-xl px-4 py-2 font-mono text-xs font-medium transition-colors ${
                  active
                    ? "text-white"
                    : "border border-sky-400/15 bg-[#0B192C]/55 text-slate-300 hover:text-white"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="store-category-pill"
                    className="absolute inset-0 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 shadow-ice-sm"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                  />
                ) : null}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400/70" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or SKU..."
              className="min-h-[42px] w-full rounded-xl border border-sky-400/25 bg-[#0B192C]/80 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as "featured" | "price-asc" | "price-desc"
              )
            }
            aria-label="Sort store products"
            className="min-h-[42px] rounded-xl border border-sky-400/25 bg-[#0B192C]/80 px-3.5 font-mono text-xs text-slate-200 focus:border-cyan-300 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price (SEK): Low → High</option>
            <option value="price-desc">Price (SEK): High → Low</option>
          </select>
        </div>
      </div>

      <RunicCircuitDivider className="my-5" />

      {/* Product Catalog Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => {
          const outOfStock = product.stockStatus === "Out of Stock";
          const shownPrice = displayPrice(product.priceSek);
          const shownCompare = product.compareAtPriceSek
            ? displayPrice(product.compareAtPriceSek)
            : null;

          return (
            <motion.article
              key={product.slug}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedProduct(product)}
              className="nordic-card nordic-card-hover metallic-sheen flex cursor-pointer flex-col justify-between p-6"
            >
              <div>
                {product.imageUrl ? (
                  <div className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-contain transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                ) : null}

                {/* Top Badges & Stock */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-sky-400/25 bg-[#050B14]/85 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300">
                      {product.category}
                    </span>
                    {product.badge ? (
                      <span className="rounded-full border border-cyan-300/35 bg-sky-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        {product.badge}
                      </span>
                    ) : null}
                  </div>

                  <span
                    className={`font-mono text-[10px] ${
                      outOfStock
                        ? "text-rose-300"
                        : product.stockStatus === "Limited"
                        ? "text-amber-300"
                        : "text-emerald-300"
                    }`}
                  >
                    ● {product.stockStatus}
                  </span>
                </div>

                <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  SKU: {product.sku}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  {product.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300/90 sm:text-sm">
                  {product.summary}
                </p>

                {/* Feature Bullets */}
                <ul className="mt-4 space-y-1.5 border-t border-sky-400/10 pt-3.5">
                  {product.features.slice(0, 4).map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-slate-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* SEK Pricing + CTA */}
              <div className="mt-6 space-y-4 border-t border-sky-400/15 pt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-2xl font-bold text-white">
                        {formatSek(shownPrice)}
                      </span>
                      {product.billingType === "monthly" ? (
                        <span className="font-mono text-xs text-cyan-300">
                          / mån
                        </span>
                      ) : null}
                      {shownCompare ? (
                        <span className="font-mono text-xs text-slate-500 line-through">
                          {formatSek(shownCompare)}
                        </span>
                      ) : null}
                    </div>
                    <p className="font-mono text-[10px] text-slate-400">
                      SEK {includeVat ? "inkl. 25% moms" : "exkl. moms"}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-sky-300">
                    <Clock className="h-3 w-3" />
                    {product.deliveryTime}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="min-h-[44px] rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-3.5 py-2 font-mono text-xs text-sky-200 hover:border-cyan-300 hover:text-white"
                  >
                    Specs
                  </button>
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-ice-sm transition-all hover:shadow-ice-md disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4 text-cyan-200" />
                    <span>{outOfStock ? "Unavailable" : "Add to Cart"}</span>
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#050B14]/85 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="store-product-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-cyan-300/40 bg-[#081526]/98 p-5 shadow-ice-lg backdrop-blur-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-7"
            >
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-sky-400/15 pb-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                    {selectedProduct.category} {"//"} {selectedProduct.sku}
                  </span>
                  <h3
                    id="store-product-title"
                    className="mt-1 font-display text-2xl font-bold text-white"
                  >
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Close product modal"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Only this region scrolls; the dialog itself stays put */}
              <div className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-1">
                {(() => {
                  const gallery = Array.from(
                    new Set(
                      [
                        ...(selectedProduct.galleryUrls || []),
                        selectedProduct.imageUrl || "",
                      ].filter(Boolean)
                    )
                  );
                  if (gallery.length === 0) return null;
                  const activeSrc = gallery[activeImageIdx] || gallery[0];
                  return (
                    <div className="space-y-3">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] p-2 sm:aspect-[16/10]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeSrc}
                          alt={`${selectedProduct.name} image ${
                            activeImageIdx + 1
                          }`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      {gallery.length > 1 ? (
                        <div className="flex gap-2.5 overflow-x-auto pb-1">
                          {gallery.map((gUrl, idx) => (
                            <button
                              key={gUrl}
                              type="button"
                              onClick={() => setActiveImageIdx(idx)}
                              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border bg-[#050B14] p-1 transition-all ${
                                activeImageIdx === idx
                                  ? "border-cyan-300 ring-2 ring-cyan-300/40"
                                  : "border-sky-400/20 opacity-70 hover:opacity-100"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={gUrl}
                                alt={`Thumbnail ${idx + 1}`}
                                className="h-full w-full object-contain"
                              />
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })()}

                <div className="flex items-baseline justify-between rounded-xl border border-sky-400/20 bg-[#050B14] px-4 py-3">
                  <div>
                    <span className="font-display text-2xl font-bold text-white">
                      {formatSek(displayPrice(selectedProduct.priceSek))}
                    </span>
                    {selectedProduct.billingType === "monthly" ? (
                      <span className="ml-1 font-mono text-xs text-cyan-300">
                        / mån
                      </span>
                    ) : null}
                    <p className="font-mono text-[10px] text-slate-400">
                      {includeVat ? "Inkl. 25% svensk moms" : "Exkl. moms"}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-emerald-300">
                    {selectedProduct.deliveryTime}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-200">
                  {selectedProduct.summary}
                </p>

                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-wider text-sky-300">
                    Included Engineering Deliverables
                  </p>
                  {selectedProduct.features.map((f) => (
                    <div
                      key={f}
                      className="flex items-start gap-2.5 rounded-xl border border-sky-400/15 bg-[#0B192C]/60 p-3 text-xs text-slate-200"
                    >
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={selectedProduct.stockStatus === "Out of Stock"}
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white shadow-ice-sm"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    Add to Cart —{" "}
                    {formatSek(displayPrice(selectedProduct.priceSek))}
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Slide-Out SEK Cart & Order Checkout Drawer */}
      <AnimatePresence>
        {cartOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 bg-[#050B14]/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-cyan-300/35 bg-[#071324]/98 p-6 backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-5 w-5 text-cyan-300" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      Hatake IT Order Cart
                    </h2>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                      Currency: SEK (kr) • 25% Moms Calculated
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/20 bg-[#050B14] text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 flex-1 overflow-y-auto space-y-5 pr-1">
                {completedOrderRef ? (
                  <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" />
                    <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                      Order Logged // {completedOrderRef}
                    </p>
                    <h3 className="font-display text-xl font-bold text-white">
                      Thank You for Your Order
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      The Hatake IT Engineering Team has received your SEK order
                      and will dispatch invoice/provisioning instructions to
                      your email shortly.
                    </p>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="rounded-2xl border border-sky-400/15 bg-[#050B14]/70 p-8 text-center space-y-2">
                    <Tag className="mx-auto h-7 w-7 text-sky-400/60" />
                    <p className="font-display text-base font-semibold text-white">
                      Your SEK Cart is Empty
                    </p>
                    <p className="text-xs text-slate-400">
                      Select any AI module, 3D WebGL kit, or engineering
                      retainer to begin.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Cart Line Items */}
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <div
                          key={item.productId}
                          className="rounded-xl border border-sky-400/20 bg-[#050B14]/85 p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-[10px] text-cyan-300">
                                {item.sku}
                              </p>
                              <p className="font-display text-sm font-bold text-white">
                                {item.name}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQty(item.productId, -item.quantity)
                              }
                              aria-label={`Remove ${item.name}`}
                              className="text-slate-500 hover:text-rose-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 rounded-lg border border-sky-400/20 bg-[#0B192C] px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.productId, -1)}
                                className="text-slate-300 hover:text-white"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center font-mono text-xs text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.productId, 1)}
                                className="text-slate-300 hover:text-white"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-xs font-semibold text-white">
                              {formatSek(item.unitPriceSek * item.quantity)}{" "}
                              <span className="text-[10px] text-slate-400">
                                exkl.
                              </span>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SEK Subtotal + 25% Swedish Moms Summary */}
                    <div className="rounded-xl border border-sky-400/20 bg-[#050B14]/90 p-4 space-y-2 font-mono text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>Subtotal (Exkl. moms)</span>
                        <span>{formatSek(subtotalSek)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Moms (25% SEK)</span>
                        <span>{formatSek(vatSek)}</span>
                      </div>
                      <div className="flex justify-between border-t border-sky-400/15 pt-2 text-sm font-bold text-cyan-300">
                        <span>Totalt att betala (SEK)</span>
                        <span>{formatSek(totalSek)}</span>
                      </div>
                    </div>

                    {/* Instant Invoice / Order Checkout Form */}
                    <form onSubmit={handleCheckout} className="space-y-3">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                        Order &amp; Invoice Dispatch Details
                      </p>

                      {orderError ? (
                        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                          {orderError}
                        </div>
                      ) : null}

                      <input
                        type="text"
                        required
                        minLength={2}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full Name *"
                        className="min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                      />
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Work / Invoice Email *"
                        className="min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company & Org.nr (Optional)"
                        className="min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Deployment notes or custom domain..."
                        className="w-full rounded-xl border border-sky-400/25 bg-[#050B14] p-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                      />

                      <button
                        type="submit"
                        disabled={submittingOrder}
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-ice-md disabled:opacity-50"
                      >
                        <span>
                          {submittingOrder
                            ? "Submitting Order..."
                            : `Confirm Order (${formatSek(totalSek)})`}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
