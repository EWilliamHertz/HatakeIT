"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BadgeEuro,
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  HandHeart,
  Heart,
  Lock,
  Percent,
  Printer,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { SectionEyebrow } from "@/components/ui/RunicDecor";
import {
  FUND_ALLOCATION,
  INVESTMENT_VEHICLES,
  MIN_DONATION_EUR,
  MIN_INVESTMENT_EUR,
  OWNERSHIP_TRACKS,
  TERM_MONTHS,
  UPLIFT_RATE,
  formatEur,
  type InvestorVehicleId,
} from "@/data/investor";

type TabId = "invest" | "donate" | "ownership";

interface ReceiptData {
  reference: string;
  kind: "investment" | "donation" | "ownership";
  name: string;
  email: string;
  amountEur: number;
  vehicle: string;
  anonymous: boolean;
  status: string;
  createdAt: string;
  maturityAt: string;
  payoutEur: number;
}

interface DonorEntry {
  name: string;
  joined: string;
  anonymous: boolean;
}

const INVEST_PRESETS = [100, 500, 1000, 5000];
const DONATE_PRESETS = [5, 20, 50, 100];

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function printReceipt(receipt: ReceiptData) {
  const win = window.open("", "_blank", "width=720,height=900");
  if (!win) return;
  const created = new Date(receipt.createdAt).toLocaleString("sv-SE");
  const maturity = receipt.maturityAt
    ? new Date(receipt.maturityAt).toLocaleDateString("sv-SE")
    : "—";
  const safe = {
    reference: escapeHtml(receipt.reference),
    name: escapeHtml(receipt.anonymous ? "Anonymous supporter" : receipt.name),
    email: escapeHtml(receipt.email),
    kind: escapeHtml(receipt.kind),
    vehicle: escapeHtml(receipt.vehicle),
    status: escapeHtml(receipt.status),
  };
  win.document.write(`<!doctype html><html><head><title>Hatake IT receipt ${receipt.reference}</title>
  <style>
    body{font-family:ui-sans-serif,system-ui,Arial,sans-serif;color:#0b192c;padding:48px;max-width:640px;margin:0 auto}
    h1{font-size:22px;margin:0 0 4px}
    .muted{color:#5b6b82;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
    table{width:100%;border-collapse:collapse;margin-top:24px;font-size:14px}
    td{padding:10px 0;border-bottom:1px solid #dbe4ef}
    td:last-child{text-align:right;font-weight:600}
    .total{font-size:18px}
    .note{margin-top:26px;font-size:11px;line-height:1.6;color:#5b6b82}
  </style></head><body>
  <p class="muted">Hatake IT — Nordic Technology</p>
  <h1>${receipt.kind === "donation" ? "Donation receipt" : receipt.kind === "investment" ? "Investment receipt" : "Ownership inquiry receipt"}</h1>
  <p class="muted">Reference ${safe.reference}</p>
  <table>
    <tr><td>Date</td><td>${created}</td></tr>
    <tr><td>Name</td><td>${safe.name}</td></tr>
    <tr><td>Email</td><td>${safe.email}</td></tr>
    <tr><td>Type</td><td>${safe.kind}</td></tr>
    ${receipt.kind !== "donation" ? `<tr><td>Vehicle</td><td>${safe.vehicle}</td></tr>` : ""}
    ${receipt.kind === "ownership" ? "" : `<tr><td>Amount</td><td>${formatEur(receipt.amountEur)}</td></tr>`}
    ${receipt.kind === "investment" ? `<tr><td>Term</td><td>${TERM_MONTHS} months from this contribution</td></tr>
    <tr><td>Matures</td><td>${maturity}</td></tr>
    <tr class="total"><td>Payout at maturity (principal + 10%)</td><td>${formatEur(receipt.payoutEur)}</td></tr>` : ""}
    <tr><td>Status</td><td>${safe.status}</td></tr>
  </table>
  <p class="note">This receipt records the contribution against the reference above. Each contribution carries its own ${TERM_MONTHS}-month term; contributions are never merged or back-dated. Donation amounts are never published, and every donation is treated equally. Full terms: hatake.it/investor/terms.</p>
  </body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

export default function InvestorPage() {
  const [tab, setTab] = useState<TabId>("invest");
  const [donors, setDonors] = useState<DonorEntry[]>([]);
  const [donorCount, setDonorCount] = useState(0);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Investment form
  const [vehicleId, setVehicleId] = useState<InvestorVehicleId>("glimmerfall-tcg");
  const [amount, setAmount] = useState("500");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Donation form
  const [donationAmount, setDonationAmount] = useState("20");
  const [anonymous, setAnonymous] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorTerms, setDonorTerms] = useState(false);

  // Ownership form
  const [ownName, setOwnName] = useState("");
  const [ownEmail, setOwnEmail] = useState("");
  const [ownTrack, setOwnTrack] = useState(OWNERSHIP_TRACKS[0].title);
  const [ownCapital, setOwnCapital] = useState("");
  const [ownMessage, setOwnMessage] = useState("");
  const [ownTerms, setOwnTerms] = useState(false);

  const vehicle = useMemo(
    () => INVESTMENT_VEHICLES.find((v) => v.id === vehicleId) ?? INVESTMENT_VEHICLES[0],
    [vehicleId]
  );

  const loadDonors = useCallback(() => {
    fetch("/api/investor")
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.donors)) setDonors(json.donors);
        if (typeof json.donorCount === "number") setDonorCount(json.donorCount);
      })
      .catch(() => {
        // The wall is decorative; the forms still work.
      });
  }, []);

  useEffect(() => {
    loadDonors();
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const sessionId = params.get("session_id");
    const ref = params.get("ref");

    if (sessionId) {
      fetch(`/api/investor/checkout?session_id=${encodeURIComponent(sessionId)}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.paid) {
            setNotice(`Payment confirmed. Receipt ${json.reference} is now marked paid.`);
            loadDonors();
          } else if (status === "cancelled") {
            setNotice("Checkout was cancelled — your receipt stays recorded as unpaid.");
          }
        })
        .catch(() => {
          // Silent: the record still exists.
        });
    } else if (status === "cancelled" && ref) {
      setNotice("Checkout was cancelled — your receipt stays recorded as unpaid.");
    }
  }, [loadDonors]);

  async function recordContribution(
    payload: Record<string, unknown>
  ): Promise<{ receipt: ReceiptData; stripeConfigured: boolean } | null> {
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/investor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to record this contribution.");
      setReceipt(json.receipt as ReceiptData);
      if (!json.stripeConfigured) {
        setNotice(
          "Your receipt is recorded. Card payment goes live as soon as the Stripe keys are set — the reference above is already reserved for you."
        );
      }
      return {
        receipt: json.receipt as ReceiptData,
        stripeConfigured: Boolean(json.stripeConfigured),
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  async function startCheckout(record: ReceiptData) {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/investor/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: record.reference }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Stripe checkout is unavailable.");
      }
      window.location.href = json.url as string;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Stripe checkout is unavailable.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleInvest(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < MIN_INVESTMENT_EUR) {
      setError(`The minimum investment is ${formatEur(MIN_INVESTMENT_EUR)}.`);
      return;
    }
    const result = await recordContribution({
      kind: "investment",
      name,
      email,
      amountEur: parsed,
      vehicle: vehicle.name,
      acceptedTerms,
    });
    if (result?.stripeConfigured) await startCheckout(result.receipt);
  }

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(donationAmount);
    if (!Number.isFinite(parsed) || parsed < MIN_DONATION_EUR) {
      setError(`The minimum donation is ${formatEur(MIN_DONATION_EUR)}.`);
      return;
    }
    const result = await recordContribution({
      kind: "donation",
      name: donorName,
      email: donorEmail,
      amountEur: parsed,
      anonymous,
      vehicle: "",
      acceptedTerms: donorTerms,
    });
    if (result?.stripeConfigured) await startCheckout(result.receipt);
  }

  async function handleOwnership(e: React.FormEvent) {
    e.preventDefault();
    await recordContribution({
      kind: "ownership",
      name: ownName,
      email: ownEmail,
      amountEur: 0,
      vehicle: `${ownTrack} · ${ownCapital || "capital tbd"}`,
      message: ownMessage,
      acceptedTerms: ownTerms,
    });
  }

  const activeReceipt = receipt;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:px-8">
      {/* Header */}
      <div className="space-y-4">
        <SectionEyebrow tag="Investor Relations" code="HATAKE IT // CAPITAL" />
        <h1 className="font-display text-3xl font-bold leading-tight metallic-heading sm:text-5xl">
          Fund the builds that are already running.
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
          Hatake IT puts capital into sealed trading-card product, print runs,
          AI and server hardware, the .eu/.shop/.social storefronts, merchandise
          and the salaries of the people shipping all of it. Contributions run
          through Stripe, every one gets a receipt, and each investment carries
          its own {TERM_MONTHS}-month term with a {Math.round(UPLIFT_RATE * 100)}%
          uplift at maturity.
        </p>
      </div>

      {/* Trust strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: CreditCard, label: "Stripe checkout", value: "EUR · card" },
          { icon: Clock, label: "Term", value: `${TERM_MONTHS} months` },
          { icon: TrendingUp, label: "Uplift", value: `+${Math.round(UPLIFT_RATE * 100)}%` },
          { icon: ShieldCheck, label: "Receipts", value: "Per contribution" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="nordic-card p-3.5">
              <Icon className="h-4 w-4 text-cyan-300" />
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {item.label}
              </p>
              <p className="font-display text-sm font-bold text-white">{item.value}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-sky-400/20 bg-[#0B192C]/70 p-1.5">
        {(
          [
            { id: "invest", label: "Invest", icon: TrendingUp },
            { id: "donate", label: "Donate", icon: HandHeart },
            { id: "ownership", label: "Ownership", icon: Percent },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError("");
                setReceipt(null);
                setNotice("");
              }}
              className={`relative flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-colors sm:text-xs ${
                active ? "text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="investor-tab-pill"
                  className="absolute inset-0 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 shadow-ice-sm"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                />
              ) : null}
              <Icon className="relative z-10 h-3.5 w-3.5 text-cyan-300" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {notice ? (
        <div className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-xs leading-relaxed text-emerald-100">
          {notice}
        </div>
      ) : null}
      {error ? (
        <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-100">
          {error}
        </div>
      ) : null}

      {/* Receipt */}
      <AnimatePresence>
        {activeReceipt ? (
          <motion.div
            key="receipt"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 nordic-card border-cyan-300/40 p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                  Receipt issued
                </p>
                <h2 className="mt-1.5 font-display text-xl font-bold text-white">
                  {activeReceipt.reference}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => printReceipt(activeReceipt)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-sky-400/30 bg-[#050B14] px-3.5 py-2 font-mono text-[11px] text-sky-200 hover:border-cyan-300"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Amount</p>
                <p className="font-display text-base font-bold text-white">
                  {activeReceipt.kind === "ownership" ? "—" : formatEur(activeReceipt.amountEur)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Recorded</p>
                <p className="text-slate-200">
                  {new Date(activeReceipt.createdAt).toLocaleDateString("sv-SE")}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {activeReceipt.kind === "investment" ? "Matures" : "Status"}
                </p>
                <p className="text-slate-200">
                  {activeReceipt.kind === "investment"
                    ? new Date(activeReceipt.maturityAt).toLocaleDateString("sv-SE")
                    : activeReceipt.status}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {activeReceipt.kind === "investment" ? "Payout at maturity" : "Type"}
                </p>
                <p className="text-slate-200">
                  {activeReceipt.kind === "investment"
                    ? formatEur(activeReceipt.payoutEur)
                    : activeReceipt.kind}
                </p>
              </div>
            </div>

            {activeReceipt.kind === "investment" ? (
              <p className="mt-3 rounded-lg border border-[#F2A900]/25 bg-[#F2A900]/5 px-3 py-2 text-[11px] leading-relaxed text-[#F2C24A]">
                This {TERM_MONTHS}-month clock belongs to this contribution only.
                A second contribution starts a separate clock and can never be
                merged with this one.
              </p>
            ) : null}

            {activeReceipt.kind !== "ownership" ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => startCheckout(activeReceipt)}
                className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-5 py-3 text-sm font-semibold text-white shadow-ice-sm disabled:opacity-50 sm:w-auto"
              >
                <CreditCard className="h-4 w-4" />
                {submitting ? "Opening Stripe…" : "Pay securely with Stripe"}
              </button>
            ) : (
              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                The founder reviews ownership inquiries personally. No payment
                is taken until a written agreement exists.
              </p>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Invest */}
      {tab === "invest" ? (
        <form onSubmit={handleInvest} className="mt-4 space-y-4">
          <div className="nordic-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-bold text-white">
              These are subjects your money might go into
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {INVESTMENT_VEHICLES.map((item) => {
                const selected = item.id === vehicleId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setVehicleId(item.id)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? "border-cyan-300/70 bg-sky-500/15 shadow-ice-sm"
                        : "border-sky-400/15 bg-[#050B14]/70 hover:border-sky-400/40"
                    }`}
                  >
                    <p className="font-display text-sm font-bold text-white">{item.name}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {item.thesis}
                    </p>
                  </button>
                );
              })}
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {vehicle.uses.map((use) => (
                <li
                  key={use}
                  className="rounded-md border border-sky-400/15 bg-[#050B14]/80 px-2 py-1 font-mono text-[10px] text-sky-200"
                >
                  {use}
                </li>
              ))}
            </ul>
          </div>

          <div className="nordic-card space-y-4 p-4 sm:p-6">
            <div>
              <label htmlFor="invest-amount" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                Contribution (EUR)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {INVEST_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`min-h-[42px] rounded-xl border px-3.5 font-mono text-xs ${
                      Number(amount) === preset
                        ? "border-cyan-300 bg-sky-500/25 text-white"
                        : "border-sky-400/20 bg-[#050B14]/80 text-slate-300"
                    }`}
                  >
                    {formatEur(preset)}
                  </button>
                ))}
              </div>
              <input
                id="invest-amount"
                type="number"
                min={MIN_INVESTMENT_EUR}
                step="1"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="mt-2 min-h-[50px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
              <p className="mt-2 font-mono text-[11px] text-slate-400">
                {formatEur(Number(amount) || 0)} principal →{" "}
                <span className="text-[#F2C24A]">
                  {formatEur((Number(amount) || 0) * (1 + UPLIFT_RATE))}
                </span>{" "}
                after {TERM_MONTHS} months.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="invest-name" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  Full name *
                </label>
                <input
                  id="invest-name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="invest-email" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  Email for the receipt *
                </label>
                <input
                  id="invest-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3.5 text-[11px] leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
              />
              <span>
                I have read and accept the{" "}
                <Link href="/investor/terms" className="text-cyan-300 underline decoration-cyan-300/40">
                  investor terms
                </Link>
                , including that each contribution has its own {TERM_MONTHS}-month
                term and that contributions cannot be combined or back-dated.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white shadow-ice-md disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Recording…" : "Record investment & open Stripe"}
            </button>
          </div>

          <div className="nordic-card p-4 sm:p-6">
            <h2 className="font-display text-base font-bold text-white">Where the money goes</h2>
            <div className="mt-3 space-y-2.5">
              {FUND_ALLOCATION.map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between gap-3 text-[11px]">
                    <span className="text-slate-200">{row.label}</span>
                    <span className="font-mono text-cyan-300">{row.share}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-700/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F2A900] to-cyan-300"
                      style={{ width: `${row.share}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{row.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </form>
      ) : null}

      {/* Donate */}
      {tab === "donate" ? (
        <div className="mt-4 space-y-4">
          <form onSubmit={handleDonate} className="nordic-card space-y-4 p-4 sm:p-6">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-300" />
              <h2 className="font-display text-lg font-bold text-white">Donate any amount</h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Donations are pure support: no term, no uplift and no ownership.
              They fund the same work as investments. Every donation is treated
              exactly the same, and the amount is never published.
            </p>

            <div className="flex flex-wrap gap-2">
              {DONATE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDonationAmount(String(preset))}
                  className={`min-h-[42px] rounded-xl border px-3.5 font-mono text-xs ${
                    Number(donationAmount) === preset
                      ? "border-rose-300 bg-rose-500/20 text-white"
                      : "border-sky-400/20 bg-[#050B14]/80 text-slate-300"
                  }`}
                >
                  {formatEur(preset)}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="donation-amount" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                Your amount (EUR, minimum {formatEur(MIN_DONATION_EUR)})
              </label>
              <input
                id="donation-amount"
                type="number"
                min={MIN_DONATION_EUR}
                step="1"
                inputMode="decimal"
                value={donationAmount}
                onChange={(event) => setDonationAmount(event.target.value)}
                className="mt-2 min-h-[50px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="donor-name" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  Name on the donor wall
                </label>
                <input
                  id="donor-name"
                  maxLength={120}
                  value={donorName}
                  onChange={(event) => setDonorName(event.target.value)}
                  disabled={anonymous}
                  placeholder={anonymous ? "Anonymous supporter" : "Your name"}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none disabled:opacity-50"
                />
              </div>
              <div>
                <label htmlFor="donor-email" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  Email for the receipt *
                </label>
                <input
                  id="donor-email"
                  type="email"
                  required
                  maxLength={160}
                  value={donorEmail}
                  onChange={(event) => setDonorEmail(event.target.value)}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3.5 text-[11px] leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
              />
              <span>
                Keep me anonymous. I will appear as “Anonymous supporter” on the
                donor wall and nowhere else.
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3.5 text-[11px] leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={donorTerms}
                onChange={(event) => setDonorTerms(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
              />
              <span>
                I accept that donations are non-refundable, carry no return, and
                that their amount is never published.{" "}
                <Link href="/investor/terms" className="text-cyan-300 underline decoration-cyan-300/40">
                  Donation terms
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-rose-300/70 bg-gradient-to-r from-rose-500/30 to-[#F2A900]/25 px-6 py-3 text-sm font-semibold text-white shadow-ice-md disabled:opacity-50"
            >
              <HandHeart className="h-4 w-4" />
              {submitting ? "Recording…" : "Donate with Stripe"}
            </button>
          </form>

          <div className="nordic-card p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Users className="h-4 w-4 text-cyan-300" />
                Donor wall
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {donorCount || donors.length} supporters
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Names only. Amounts are never listed, ranked or compared — a €5
              donation is shown exactly like a €5,000 one.
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {donors.map((donor, index) => (
                <li
                  key={`${donor.name}-${donor.joined}-${index}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/12 bg-[#050B14]/70 px-3 py-2 text-[11px]"
                >
                  <span className="truncate text-slate-200">{donor.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500">
                    {donor.joined}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Ownership */}
      {tab === "ownership" ? (
        <form onSubmit={handleOwnership} className="mt-4 space-y-4">
          <div className="nordic-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-bold text-white">
              Ask about a share of a project or company
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Ownership is negotiated, not sold off a shelf. Send the shape of
              what you are looking for and the founder answers personally.
            </p>
            <div className="mt-3 space-y-2">
              {OWNERSHIP_TRACKS.map((track) => (
                <button
                  key={track.title}
                  type="button"
                  onClick={() => setOwnTrack(track.title)}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    ownTrack === track.title
                      ? "border-cyan-300/70 bg-sky-500/15"
                      : "border-sky-400/15 bg-[#050B14]/70"
                  }`}
                >
                  <p className="text-xs font-semibold text-white">{track.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                    {track.detail}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="nordic-card space-y-4 p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="own-name" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  Name *
                </label>
                <input
                  id="own-name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={ownName}
                  onChange={(event) => setOwnName(event.target.value)}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="own-email" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  Email *
                </label>
                <input
                  id="own-email"
                  type="email"
                  required
                  maxLength={160}
                  value={ownEmail}
                  onChange={(event) => setOwnEmail(event.target.value)}
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="own-capital" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                Capital range you are considering
              </label>
              <input
                id="own-capital"
                maxLength={80}
                value={ownCapital}
                onChange={(event) => setOwnCapital(event.target.value)}
                placeholder="e.g. €10,000 – €25,000"
                className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="own-message" className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                Which project, and what percentage are you asking about?
              </label>
              <textarea
                id="own-message"
                rows={4}
                maxLength={2000}
                value={ownMessage}
                onChange={(event) => setOwnMessage(event.target.value)}
                className="mt-2 w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3.5 text-[11px] leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={ownTerms}
                onChange={(event) => setOwnTerms(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
              />
              <span>
                I understand this is an inquiry, not an offer, and that nothing
                is binding until a written agreement is signed.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              <ArrowRight className="h-4 w-4" />
              {submitting ? "Sending…" : "Send ownership inquiry"}
            </button>
          </div>
        </form>
      ) : null}

      {/* Terms teaser */}
      <div className="mt-6 nordic-card border-[#F2A900]/30 p-4 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
          <BadgeEuro className="h-4 w-4 text-[#F2C24A]" />
          The short version
        </h2>
        <ul className="mt-2.5 space-y-1.5 text-[11px] leading-relaxed text-slate-300">
          <li>• Each investment matures {TERM_MONTHS} months after its own payment date.</li>
          <li>• {Math.round(UPLIFT_RATE * 100)}% uplift is calculated per contribution, never on a combined balance.</li>
          <li>• A €50 investment followed 34 months later by €5,000 matures as two separate amounts.</li>
          <li>• Donations carry no return; amounts are never published; anonymity is permanent.</li>
          <li>• Ownership inquiries are non-binding until a written agreement exists.</li>
        </ul>
        <Link
          href="/investor/terms"
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300 hover:text-white"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Read the full terms
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <p className="mt-5 flex items-start gap-2 text-[10px] leading-relaxed text-slate-500">
        <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Capital is at risk. Contributions are voluntary and do not constitute a
        public offering of securities. Participation is subject to the
        founder&apos;s review, identity checks where required, and the full written
        terms.
      </p>
    </div>
  );
}
