import React from "react";
import { Receipt } from "lucide-react";
import { TERMS_COPY } from "@/i18n/terms";
import type { Locale } from "@/i18n/locales";

/** The four commercial rules, shown on both the store and the inquiry form. */
export function TermsCard({ locale }: { locale: Locale }) {
  const copy = TERMS_COPY[locale];

  return (
    <section className="rounded-2xl border border-sky-400/15 bg-[#0B192C]/55 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Receipt className="h-4 w-4 text-cyan-300" />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-sky-300">
          {copy.eyebrow}
        </span>
      </div>
      <h2 className="mt-2 font-display text-lg font-bold text-white sm:text-xl">
        {copy.heading}
      </h2>
      <ol className="mt-3 space-y-2">
        {copy.rules.map((rule, index) => (
          <li
            key={rule}
            className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300/90 sm:text-sm"
          >
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-sky-400/25 bg-[#050B14] font-mono text-[10px] text-cyan-300">
              {index + 1}
            </span>
            <span>{rule}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 flex flex-wrap items-baseline gap-2 border-t border-sky-400/10 pt-3 font-mono text-[11px] text-slate-400">
        <span className="uppercase tracking-wider">{copy.retainerLabel}</span>
        <span className="font-semibold text-cyan-300">{copy.retainerValue}</span>
      </p>
    </section>
  );
}
