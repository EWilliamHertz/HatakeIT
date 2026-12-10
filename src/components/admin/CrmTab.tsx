"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Layers,
  Package,
  Plus,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { formatSek } from "@/data/store";
import {
  ORDER_STAGES,
  marginPct,
  profitB2b,
  profitB2c,
  voteCounts,
  type InventoryItem,
  type OrderStage,
  type PurchaseOrderDraft,
} from "@/data/crm";

const STAGE_TONE: Record<OrderStage, string> = {
  Proposed: "border-slate-400/30 bg-slate-500/10 text-slate-300",
  Voting: "border-amber-300/40 bg-amber-500/10 text-amber-200",
  Approved: "border-cyan-300/50 bg-sky-500/15 text-cyan-200",
  Ordered: "border-indigo-300/40 bg-indigo-500/15 text-indigo-200",
  Received: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
};

type Draft = {
  title: string;
  supplier: string;
  sku: string;
  category: string;
  stage: OrderStage;
  quantity: string;
  purchasePriceSek: string;
  weightKg: string;
  b2bPriceSek: string;
  b2cPriceSek: string;
  notes: string;
  photos: string[];
};

const EMPTY_DRAFT: Draft = {
  title: "",
  supplier: "",
  sku: "",
  category: "",
  stage: "Proposed",
  quantity: "1",
  purchasePriceSek: "",
  weightKg: "",
  b2bPriceSek: "",
  b2cPriceSek: "",
  notes: "",
  photos: [""],
};

function draftFromOrder(order: PurchaseOrderDraft): Draft {
  return {
    title: order.title,
    supplier: order.supplier,
    sku: order.sku,
    category: order.category,
    stage: order.stage,
    quantity: String(order.quantity),
    purchasePriceSek: String(order.purchasePriceSek),
    weightKg: String(order.weightKg),
    b2bPriceSek: String(order.b2bPriceSek),
    b2cPriceSek: String(order.b2cPriceSek),
    notes: order.notes,
    photos: order.photos.length ? order.photos : [""],
  };
}

function draftPayload(draft: Draft) {
  return {
    title: draft.title,
    supplier: draft.supplier,
    sku: draft.sku,
    category: draft.category,
    stage: draft.stage,
    quantity: Number(draft.quantity) || 0,
    purchasePriceSek: Number(draft.purchasePriceSek) || 0,
    weightKg: Number(draft.weightKg) || 0,
    b2bPriceSek: Number(draft.b2bPriceSek) || 0,
    b2cPriceSek: Number(draft.b2cPriceSek) || 0,
    notes: draft.notes,
    photos: draft.photos.filter(Boolean),
  };
}

function NumberField({
  label,
  value,
  onChange,
  suffix,
  step = "1",
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  suffix?: string;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
        {label}
      </span>
      <div className="relative mt-1">
        <input
          type="number"
          min="0"
          step={step}
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 pr-10 text-sm text-white focus:border-cyan-300 focus:outline-none"
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
            {suffix}
          </span>
        ) : null}
      </div>
    </label>
  );
}

export function CrmTab({ firebaseUid }: { firebaseUid: string | null }) {
  const [subTab, setSubTab] = useState<"orders" | "inventory">("orders");
  const [orders, setOrders] = useState<PurchaseOrderDraft[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const [showOrderForm, setShowOrderForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<PurchaseOrderDraft | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [invDraft, setInvDraft] = useState({
    name: "",
    sku: "",
    category: "",
    location: "",
    quantity: "0",
    unit: "unit",
    weightKg: "",
    purchasePriceSek: "",
    b2bPriceSek: "",
    b2cPriceSek: "",
    photos: [""],
  });

  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null);

  const voter = firebaseUid || "env-admin";

  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      ...(firebaseUid ? { "x-firebase-uid": firebaseUid } : {}),
    }),
    [firebaseUid]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/crm", { headers, cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to load the CRM records.");
      if (Array.isArray(json.orders)) setOrders(json.orders);
      if (Array.isArray(json.inventory)) setInventory(json.inventory);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load the CRM records.");
    } finally {
      setLoading(false);
    }
  }, [headers]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!lightbox) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight")
        setLightbox((current) =>
          current
            ? { ...current, index: (current.index + 1) % current.photos.length }
            : null
        );
      if (event.key === "ArrowLeft")
        setLightbox((current) =>
          current
            ? {
                ...current,
                index: (current.index - 1 + current.photos.length) % current.photos.length,
              }
            : null
        );
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightbox]);

  async function createOrder(event: React.FormEvent) {
    event.preventDefault();
    setBusyId("create-order");
    setError("");
    try {
      const res = await fetch("/api/admin/crm", {
        method: "POST",
        headers,
        body: JSON.stringify({ type: "order", ...draftPayload(draft) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to create the order.");
      setOrders((prev) => [json.order as PurchaseOrderDraft, ...prev]);
      setDraft(EMPTY_DRAFT);
      setShowOrderForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create the order.");
    } finally {
      setBusyId("");
    }
  }

  async function saveOrder(event: React.FormEvent) {
    event.preventDefault();
    if (!editingOrder) return;
    setBusyId(editingOrder.id);
    setError("");
    try {
      const res = await fetch("/api/admin/crm", {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          type: "order",
          id: editingOrder.id,
          patch: draftPayload(draft),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to save this order.");
      setOrders(json.orders as PurchaseOrderDraft[]);
      setEditingOrder(null);
      setDraft(EMPTY_DRAFT);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save this order.");
    } finally {
      setBusyId("");
    }
  }

  async function vote(order: PurchaseOrderDraft, direction: "up" | "down") {
    setBusyId(order.id);
    try {
      const res = await fetch("/api/admin/crm", {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          type: "vote",
          id: order.id,
          voter,
          vote: order.votes?.[voter] === direction ? null : direction,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Vote failed.");
      setOrders(json.orders as PurchaseOrderDraft[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Vote failed.");
    } finally {
      setBusyId("");
    }
  }

  async function moveStage(order: PurchaseOrderDraft, stage: OrderStage) {
    setOrders((prev) =>
      prev.map((entry) => (entry.id === order.id ? { ...entry, stage } : entry))
    );
    setBusyId(order.id);
    try {
      const res = await fetch("/api/admin/crm", {
        method: "PATCH",
        headers,
        body: JSON.stringify({ type: "order", id: order.id, patch: { stage } }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to move this order.");
      setOrders(json.orders as PurchaseOrderDraft[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to move this order.");
      load();
    } finally {
      setBusyId("");
    }
  }

  async function removeOrder(order: PurchaseOrderDraft) {
    if (!window.confirm(`Delete “${order.title}”?`)) return;
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/admin/crm?type=order&id=${encodeURIComponent(order.id)}`, {
        method: "DELETE",
        headers,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to delete this order.");
      setOrders(json.orders as PurchaseOrderDraft[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete this order.");
    } finally {
      setBusyId("");
    }
  }

  async function createInventory(event: React.FormEvent) {
    event.preventDefault();
    setBusyId("create-inventory");
    setError("");
    try {
      const res = await fetch("/api/admin/crm", {
        method: "POST",
        headers,
        body: JSON.stringify({
          type: "inventory",
          ...invDraft,
          quantity: Number(invDraft.quantity) || 0,
          weightKg: Number(invDraft.weightKg) || 0,
          purchasePriceSek: Number(invDraft.purchasePriceSek) || 0,
          b2bPriceSek: Number(invDraft.b2bPriceSek) || 0,
          b2cPriceSek: Number(invDraft.b2cPriceSek) || 0,
          photos: invDraft.photos.filter(Boolean),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to add inventory.");
      setInventory(json.inventory as InventoryItem[]);
      setInvDraft({
        name: "",
        sku: "",
        category: "",
        location: "",
        quantity: "0",
        unit: "unit",
        weightKg: "",
        purchasePriceSek: "",
        b2bPriceSek: "",
        b2cPriceSek: "",
        photos: [""],
      });
      setShowInventoryForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add inventory.");
    } finally {
      setBusyId("");
    }
  }

  async function adjustQuantity(item: InventoryItem, delta: number) {
    const next = Math.max(0, item.quantity + delta);
    setInventory((prev) =>
      prev.map((entry) => (entry.id === item.id ? { ...entry, quantity: next } : entry))
    );
    try {
      await fetch("/api/admin/crm", {
        method: "PATCH",
        headers,
        body: JSON.stringify({ type: "inventory", id: item.id, patch: { quantity: next } }),
      });
    } catch {
      // Local value stays; reload restores the server value.
    }
  }

  async function removeInventory(item: InventoryItem) {
    if (!window.confirm(`Remove “${item.name}” from inventory?`)) return;
    try {
      const res = await fetch(
        `/api/admin/crm?type=inventory&id=${encodeURIComponent(item.id)}`,
        { method: "DELETE", headers }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to remove this item.");
      setInventory(json.inventory as InventoryItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove this item.");
    }
  }

  const totalStockValue = inventory.reduce(
    (total, item) => total + item.quantity * item.purchasePriceSek,
    0
  );
  const totalB2cValue = inventory.reduce(
    (total, item) => total + item.quantity * item.b2cPriceSek,
    0
  );

  const orderForm = (
    <form
      onSubmit={editingOrder ? saveOrder : createOrder}
      className="nordic-card space-y-4 border-cyan-300/30 p-4 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
            {editingOrder ? "Edit purchase order" : "New purchase order"}
          </p>
          <h3 className="font-display text-lg font-bold text-white">
            {editingOrder ? editingOrder.title : "Plan an order"}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingOrder(null);
            setShowOrderForm(false);
            setDraft(EMPTY_DRAFT);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300"
          aria-label="Close order form"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Title *
          </span>
          <input
            required
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Supplier
          </span>
          <input
            value={draft.supplier}
            onChange={(event) => setDraft({ ...draft, supplier: event.target.value })}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            SKU
          </span>
          <input
            value={draft.sku}
            onChange={(event) => setDraft({ ...draft, sku: event.target.value })}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Category
          </span>
          <input
            value={draft.category}
            onChange={(event) => setDraft({ ...draft, category: event.target.value })}
            placeholder="Sealed TCG, hardware…"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-300 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Stage
          </span>
          <select
            value={draft.stage}
            onChange={(event) =>
              setDraft({ ...draft, stage: event.target.value as OrderStage })
            }
            className="mt-1 min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
          >
            {ORDER_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <NumberField
          label="Quantity"
          value={draft.quantity}
          onChange={(value) => setDraft({ ...draft, quantity: value })}
        />
        <NumberField
          label="Purchase"
          suffix="kr"
          value={draft.purchasePriceSek}
          onChange={(value) => setDraft({ ...draft, purchasePriceSek: value })}
        />
        <NumberField
          label="Weight"
          suffix="kg"
          step="0.01"
          value={draft.weightKg}
          onChange={(value) => setDraft({ ...draft, weightKg: value })}
        />
        <NumberField
          label="B2B price"
          suffix="kr"
          value={draft.b2bPriceSek}
          onChange={(value) => setDraft({ ...draft, b2bPriceSek: value })}
        />
        <NumberField
          label="B2C price"
          suffix="kr"
          value={draft.b2cPriceSek}
          onChange={(value) => setDraft({ ...draft, b2cPriceSek: value })}
        />
      </div>

      <label className="block">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          Notes
        </span>
        <textarea
          rows={3}
          value={draft.notes}
          onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
          className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 p-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
        />
      </label>

      <div className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          Photo gallery
        </p>
        {draft.photos.map((photo, index) => (
          <div key={index} className="relative">
            <ImageUploadField
              label={`Photo ${index + 1}`}
              value={photo}
              onChange={(next) => {
                const photos = [...draft.photos];
                photos[index] = next;
                setDraft({ ...draft, photos });
              }}
            />
            {draft.photos.length > 1 ? (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    photos: draft.photos.filter((_, i) => i !== index),
                  })
                }
                className="mt-1 font-mono text-[10px] uppercase tracking-wider text-rose-300"
              >
                Remove photo
              </button>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setDraft({ ...draft, photos: [...draft.photos, ""] })}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B14] px-3 py-2 font-mono text-[11px] text-sky-200"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Add another photo
        </button>
      </div>

      <button
        type="submit"
        disabled={Boolean(busyId)}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto"
      >
        {editingOrder ? "Save order" : "Create order"}
      </button>
    </form>
  );

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-sky-400/20 bg-[#0B192C]/70 p-1.5">
        {(
          [
            { id: "orders", label: "Order planning", icon: Calculator },
            { id: "inventory", label: "Inventory", icon: Package },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                active
                  ? "border-cyan-300/60 bg-sky-500/20 text-white"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 text-cyan-300" />
              {item.label}
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-100">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="nordic-card p-6 font-mono text-xs text-slate-400">
          Loading CRM records…
        </div>
      ) : null}

      {!loading && subTab === "orders" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Order planning</h2>
              <p className="text-[11px] text-slate-400">
                {orders.length} drafts · vote on what gets purchased, with photos,
                weight and both margin scenarios.
              </p>
            </div>
            {!showOrderForm && !editingOrder ? (
              <button
                type="button"
                onClick={() => {
                  setDraft(EMPTY_DRAFT);
                  setShowOrderForm(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-300/60 bg-sky-500/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Plus className="h-4 w-4" />
                New order
              </button>
            ) : null}
          </div>

          {showOrderForm && !editingOrder ? orderForm : null}

          {orders.map((order) => {
            const votes = voteCounts(order.votes);
            const myVote = order.votes?.[voter];
            const b2bProfit = profitB2b(order);
            const b2cProfit = profitB2c(order);
            const isBusy = busyId === order.id;

            return (
              <article key={order.id} className="nordic-card space-y-4 p-4 sm:p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          STAGE_TONE[order.stage]
                        }`}
                      >
                        {order.stage}
                      </span>
                      <span className="rounded-full border border-sky-400/20 bg-[#050B14]/70 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {order.category}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {order.sku || "no SKU"}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold leading-snug text-white sm:text-lg">
                      {order.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {order.supplier || "No supplier"} · {order.quantity} pcs ·{" "}
                      {order.weightKg} kg / unit
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => vote(order, "up")}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 font-mono text-[11px] ${
                        myVote === "up"
                          ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                          : "border-sky-400/20 bg-[#050B14]/70 text-slate-300"
                      }`}
                      aria-label={`Vote for ${order.title}`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {votes.up}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => vote(order, "down")}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 font-mono text-[11px] ${
                        myVote === "down"
                          ? "border-rose-400/60 bg-rose-500/15 text-rose-200"
                          : "border-sky-400/20 bg-[#050B14]/70 text-slate-300"
                      }`}
                      aria-label={`Vote against ${order.title}`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      {votes.down}
                    </button>
                  </div>
                </div>

                {order.photos.length ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {order.photos.map((photo, index) => (
                      <button
                        key={`${order.id}-photo-${index}`}
                        type="button"
                        onClick={() => setLightbox({ photos: order.photos, index })}
                        className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo}
                          alt={`${order.title} photo ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                  <div className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                      Purchase
                    </p>
                    <p className="font-display text-sm font-bold text-white">
                      {formatSek(order.purchasePriceSek)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                      B2B price
                    </p>
                    <p className="font-display text-sm font-bold text-sky-200">
                      {formatSek(order.b2bPriceSek)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                      B2C price
                    </p>
                    <p className="font-display text-sm font-bold text-cyan-200">
                      {formatSek(order.b2cPriceSek)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-emerald-300/80">
                      B2B profit
                    </p>
                    <p className="font-display text-sm font-bold text-emerald-200">
                      {formatSek(b2bProfit)}
                    </p>
                    <p className="font-mono text-[9px] text-emerald-300/70">
                      {marginPct(order.b2bPriceSek, order.purchasePriceSek)}% margin
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-emerald-300/80">
                      B2C profit
                    </p>
                    <p className="font-display text-sm font-bold text-emerald-200">
                      {formatSek(b2cProfit)}
                    </p>
                    <p className="font-mono text-[9px] text-emerald-300/70">
                      {marginPct(order.b2cPriceSek, order.purchasePriceSek)}% margin
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-400/15 bg-[#0B192C]/50 px-3 py-2 text-[11px]">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <TrendingUp className="h-3.5 w-3.5 text-cyan-300" />
                    Full quantity profit
                  </span>
                  <span className="font-mono text-emerald-200">
                    B2B {formatSek(b2bProfit * order.quantity)} · B2C{" "}
                    {formatSek(b2cProfit * order.quantity)}
                  </span>
                </div>

                {order.notes ? (
                  <p className="text-[11px] leading-relaxed text-slate-400">{order.notes}</p>
                ) : null}

                <div className="flex flex-wrap gap-1.5 border-t border-sky-400/10 pt-3">
                  {ORDER_STAGES.map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      disabled={isBusy}
                      onClick={() => moveStage(order, stage)}
                      className={`min-h-[32px] rounded-lg border px-2.5 font-mono text-[10px] ${
                        order.stage === stage
                          ? STAGE_TONE[stage]
                          : "border-sky-400/12 bg-[#050B14]/60 text-slate-500 hover:text-slate-200"
                      }`}
                    >
                      {stage}
                    </button>
                  ))}
                  <div className="ml-auto flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOrder(order);
                        setDraft(draftFromOrder(order));
                        setShowOrderForm(false);
                        window.scrollTo({ top: 180, behavior: "smooth" });
                      }}
                      className="min-h-[32px] rounded-lg border border-sky-400/25 bg-[#0B192C] px-2.5 font-mono text-[10px] text-sky-200"
                    >
                      Adjust
                    </button>
                    <button
                      type="button"
                      onClick={() => removeOrder(order)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-rose-400/25 bg-rose-500/10 px-2.5 font-mono text-[10px] text-rose-200"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {editingOrder ? orderForm : null}
        </div>
      ) : null}

      {!loading && subTab === "inventory" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Inventory log</h2>
              <p className="text-[11px] text-slate-400">
                {inventory.length} lines · stock at cost {formatSek(totalStockValue)} ·
                retail value {formatSek(totalB2cValue)}
              </p>
            </div>
            {!showInventoryForm ? (
              <button
                type="button"
                onClick={() => setShowInventoryForm(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-300/60 bg-sky-500/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Plus className="h-4 w-4" />
                Add stock
              </button>
            ) : null}
          </div>

          {showInventoryForm ? (
            <form onSubmit={createInventory} className="nordic-card space-y-3 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">New inventory line</h3>
                <button
                  type="button"
                  onClick={() => setShowInventoryForm(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300"
                  aria-label="Close inventory form"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Item name *"
                  value={invDraft.name}
                  onChange={(event) => setInvDraft({ ...invDraft, name: event.target.value })}
                  className="min-h-[44px] rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-300 focus:outline-none"
                />
                <input
                  placeholder="SKU"
                  value={invDraft.sku}
                  onChange={(event) => setInvDraft({ ...invDraft, sku: event.target.value })}
                  className="min-h-[44px] rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-300 focus:outline-none"
                />
                <input
                  placeholder="Category"
                  value={invDraft.category}
                  onChange={(event) => setInvDraft({ ...invDraft, category: event.target.value })}
                  className="min-h-[44px] rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-300 focus:outline-none"
                />
                <input
                  placeholder="Location / shelf"
                  value={invDraft.location}
                  onChange={(event) => setInvDraft({ ...invDraft, location: event.target.value })}
                  className="min-h-[44px] rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan-300 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <NumberField
                  label="Quantity"
                  value={invDraft.quantity}
                  onChange={(value) => setInvDraft({ ...invDraft, quantity: value })}
                />
                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Unit
                  </span>
                  <input
                    value={invDraft.unit}
                    onChange={(event) => setInvDraft({ ...invDraft, unit: event.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
                  />
                </label>
                <NumberField
                  label="Weight"
                  suffix="kg"
                  step="0.01"
                  value={invDraft.weightKg}
                  onChange={(value) => setInvDraft({ ...invDraft, weightKg: value })}
                />
                <NumberField
                  label="Purchase"
                  suffix="kr"
                  value={invDraft.purchasePriceSek}
                  onChange={(value) => setInvDraft({ ...invDraft, purchasePriceSek: value })}
                />
                <NumberField
                  label="B2B"
                  suffix="kr"
                  value={invDraft.b2bPriceSek}
                  onChange={(value) => setInvDraft({ ...invDraft, b2bPriceSek: value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <NumberField
                  label="B2C"
                  suffix="kr"
                  value={invDraft.b2cPriceSek}
                  onChange={(value) => setInvDraft({ ...invDraft, b2cPriceSek: value })}
                />
              </div>
              <ImageUploadField
                label="Photo"
                value={invDraft.photos[0] || ""}
                onChange={(next) => setInvDraft({ ...invDraft, photos: [next] })}
              />
              <button
                type="submit"
                disabled={Boolean(busyId)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-sky-500/25 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto"
              >
                Add to inventory
              </button>
            </form>
          ) : null}

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {inventory.map((item) => (
              <article key={item.id} className="nordic-card flex gap-3 p-3.5">
                {item.photos[0] ? (
                  <button
                    type="button"
                    onClick={() => setLightbox({ photos: item.photos, index: 0 })}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photos[0]}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-sky-400/15 bg-[#050B14] text-slate-600">
                    <Package className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-bold text-white">
                        {item.name}
                      </h3>
                      <p className="font-mono text-[10px] text-slate-500">
                        {item.sku} · {item.category} · {item.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeInventory(item)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/10 text-rose-200"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-lg border border-sky-400/20 bg-[#050B14]/70">
                      <button
                        type="button"
                        onClick={() => adjustQuantity(item, -1)}
                        className="flex h-8 w-8 items-center justify-center text-slate-300"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="min-w-[52px] text-center font-mono text-xs text-white">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQuantity(item, 1)}
                        className="flex h-8 w-8 items-center justify-center text-slate-300"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">
                      {item.weightKg} kg / {item.unit}
                    </span>
                  </div>

                  <div className="mt-2 rounded-lg border border-sky-400/15 bg-[#050B14]/70 px-2.5 py-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Price range
                    </p>
                    <p className="font-display text-xs font-bold text-cyan-200">
                      B2B {formatSek(item.b2bPriceSek)} — B2C {formatSek(item.b2cPriceSek)}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      Inköp {formatSek(item.purchasePriceSek)} · profit{" "}
                      {formatSek(profitB2b(item))} / {formatSek(profitB2c(item))}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {inventory.length === 0 ? (
            <div className="nordic-card p-6 text-sm text-slate-400">
              No inventory lines yet. Add the first item to start the log.
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Photo lightbox */}
      {lightbox
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Photo gallery"
              className="fixed inset-0 z-[120] flex flex-col bg-[#03070E]/95 backdrop-blur-xl"
              onClick={() => setLightbox(null)}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  Photo {lightbox.index + 1} / {lightbox.photos.length}
                </p>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#050B14] text-slate-200"
                  aria-label="Close gallery"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                className="relative flex flex-1 items-center justify-center p-4 sm:p-8"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((current) =>
                      current
                        ? {
                            ...current,
                            index:
                              (current.index - 1 + current.photos.length) %
                              current.photos.length,
                          }
                        : null
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightbox.photos[lightbox.index]}
                  alt={`Gallery photo ${lightbox.index + 1}`}
                  className="max-h-full max-w-full rounded-xl object-contain"
                />
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((current) =>
                      current
                        ? {
                            ...current,
                            index: (current.index + 1) % current.photos.length,
                          }
                        : null
                    )
                  }
                  aria-label="Next photo"
                  className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
