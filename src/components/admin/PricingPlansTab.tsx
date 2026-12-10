"use client";

import React, { useEffect, useState } from "react";
import { Calculator, Clock, RotateCcw, Save, Tag, TrendingUp } from "lucide-react";
import { CARE_PLANS, HOURLY_PLANS } from "@/data/pricing";
import { formatSek } from "@/data/store";

/**
 * Editable rate sheet for the pricing page. Rates are drafts: they persist in
 * this browser only, so nothing goes public until the numbers are copied into
 * src/data/pricing.ts and deployed.
 */
interface RateSheet {
  hourly: number;
  dayRate: number;
  careBasic: number;
  careStudio: number;
  carePartner: number;
}

const STORAGE_KEY = "hatake_it_rate_sheet";

const DEFAULTS: RateSheet = {
  hourly: HOURLY_PLANS[0].priceSek,
  dayRate: HOURLY_PLANS[1].priceSek,
  careBasic: CARE_PLANS[0].priceSek,
  careStudio: CARE_PLANS[1].priceSek,
  carePartner: CARE_PLANS[2].priceSek,
};

const FIELDS: { key: keyof RateSheet; label: string; unit: string }[] = [
  { key: "hourly", label: "Engineering", unit: "kr / hour" },
  { key: "dayRate", label: "Full day", unit: "kr / 8 hours" },
  { key: "careBasic", label: "Care Basic", unit: "kr / month" },
  { key: "careStudio", label: "Care Studio", unit: "kr / month" },
  { key: "carePartner", label: "Care Partner", unit: "kr / month" },
];

export function PricingPlansTab() {
  const [rates, setRates] = useState<RateSheet>(DEFAULTS);
  const [hoursPerWeek, setHoursPerWeek] = useState(20);
  const [careClients, setCareClients] = useState(3);
  const [saved, setSaved] = useState<"" | "saved" | "reset">("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<RateSheet>;
      setRates((current) => ({ ...current, ...parsed }));
    } catch {
      // A corrupt draft is not worth failing the tab over.
    }
  }, []);

  function update(key: keyof RateSheet, value: string) {
    const parsed = Number(value);
    setRates((current) => ({ ...current, [key]: Number.isFinite(parsed) ? parsed : 0 }));
    setSaved("");
  }

  function save() {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rates));
    setSaved("saved");
  }

  function reset() {
    setRates(DEFAULTS);
    window.localStorage.removeItem(STORAGE_KEY);
    setSaved("reset");
  }

  const billableHours = Math.round(hoursPerWeek * 4.33);
  const engineeringValue = billableHours * rates.hourly;
  const careValue = (rates.careBasic + rates.careStudio + rates.carePartner) * careClients;
  const dayRateEquivalent = rates.dayRate / 8;
  const dayRateWins = dayRateEquivalent > rates.hourly;

  return (
    <div className="space-y-5">
      <div className="nordic-card p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Tag className="h-4 w-4 text-cyan-300" />
              Hours &amp; monthly rates
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Drafts only — saved in this browser. Copy the numbers you settle on into{" "}
              <code className="text-cyan-300">src/data/pricing.ts</code> to publish them.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-3.5 font-mono text-[11px] text-cyan-100 hover:text-white"
            >
              <Save className="h-3.5 w-3.5" />
              Save draft
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 font-mono text-[11px] text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
        {saved ? (
          <p className="mt-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] text-emerald-200">
            {saved === "saved" ? "Draft saved in this browser." : "Draft cleared; published defaults restored."}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
                {field.label}
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step={10}
                  inputMode="numeric"
                  value={rates[field.key]}
                  onChange={(event) => update(field.key, event.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
                />
                <span className="shrink-0 font-mono text-[10px] text-slate-500">{field.unit}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="nordic-card p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <Calculator className="h-4 w-4 text-cyan-300" />
            Capacity model
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Billable hours / week
              </span>
              <input
                type="number"
                min={0}
                max={60}
                value={hoursPerWeek}
                onChange={(event) => setHoursPerWeek(Number(event.target.value) || 0)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Care clients
              </span>
              <input
                type="number"
                min={0}
                value={careClients}
                onChange={(event) => setCareClients(Number(event.target.value) || 0)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-3 text-sm text-white focus:border-cyan-300 focus:outline-none"
              />
            </label>
          </div>
          <dl className="mt-4 space-y-2 font-mono text-[11px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">Billable hours / month</dt>
              <dd className="text-slate-200">{billableHours} h</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">Engineering value / month</dt>
              <dd className="text-cyan-300">{formatSek(engineeringValue)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-400">One client per care tier / month</dt>
              <dd className="text-cyan-300">{formatSek(careValue)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-sky-400/10 pt-2">
              <dt className="text-slate-400">Recurring share of total</dt>
              <dd className="text-[#F2C24A]">
                {engineeringValue + careValue > 0
                  ? `${Math.round((careValue / (engineeringValue + careValue)) * 100)}%`
                  : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="nordic-card p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <Clock className="h-4 w-4 text-cyan-300" />
            Day rate check
          </h3>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-300/90">
            The day rate only makes sense if it beats eight billable hours at the hourly rate.
          </p>
          <p className="mt-3 font-display text-2xl font-bold text-white">
            {formatSek(rates.dayRate)}
            <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              = {formatSek(dayRateEquivalent)} / h
            </span>
          </p>
          <p
            className={`mt-2 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider ${
              dayRateWins
                ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                : "border-[#F2A900]/35 bg-[#F2A900]/10 text-[#F2C24A]"
            }`}
          >
            <TrendingUp className="h-3 w-3" />
            {dayRateWins ? "Beats the hourly rate" : "Below the hourly rate — raise the day rate"}
          </p>
          <p className="mt-3 font-mono text-[10px] leading-relaxed text-slate-500">
            Eight hours at {formatSek(rates.hourly)} = {formatSek(rates.hourly * 8)}.
          </p>
        </div>
      </div>
    </div>
  );
}
