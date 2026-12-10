"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Filter, ShoppingBag } from "lucide-react";
import {
  MEMOIR_BOOKSTORES,
  MEMOIR_COUNTRIES,
  type MemoirCountryCode,
} from "@/data/memoirs";

/**
 * Where to buy. Same retailer set as the book's own site, but filtered by
 * country instead of searched: the list is short enough that a search field
 * would only add a step.
 */
export function BookstoreDirectory() {
  const [country, setCountry] = useState<"ALL" | MemoirCountryCode>("ALL");

  const stores = useMemo(
    () =>
      country === "ALL"
        ? MEMOIR_BOOKSTORES
        : MEMOIR_BOOKSTORES.filter((store) => store.countryCode === country),
    [country]
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const store of MEMOIR_BOOKSTORES) {
      map.set(store.countryCode, (map.get(store.countryCode) ?? 0) + 1);
    }
    return map;
  }, []);

  return (
    <div className="nordic-card metallic-sheen overflow-hidden p-0">
      <div className="border-b border-sky-400/15 bg-[#050B14]/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/40 bg-sky-500/15 text-cyan-300">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Where to buy
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
              {MEMOIR_BOOKSTORES.length} retailers · paperback and ebook ·
              worldwide
            </p>
          </div>
        </div>
      </div>

      <div className="border-b border-sky-400/15 bg-[#050B14]/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
            <Filter className="h-3 w-3" />
            Country
          </span>
          {MEMOIR_COUNTRIES.map((option) => {
            const active = country === option.code;
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => setCountry(option.code)}
                aria-pressed={active}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-cyan-300/60 bg-sky-500/25 text-white"
                    : "border-sky-400/15 bg-[#0B192C]/60 text-slate-300 hover:border-sky-400/40 hover:text-white"
                }`}
              >
                <span aria-hidden="true">{option.flag}</span>
                <span>{option.name}</span>
                <span className="text-slate-500">
                  {option.code === "ALL"
                    ? MEMOIR_BOOKSTORES.length
                    : counts.get(option.code) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
        {stores.map((store) => (
          <li key={store.id}>
            <a
              href={store.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col justify-between gap-3 rounded-xl border border-sky-400/15 bg-[#0B192C]/60 p-4 transition-colors hover:border-cyan-300/50 hover:bg-[#0B192C]/85"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-2 font-display text-base font-bold text-white group-hover:text-cyan-200">
                    <span aria-hidden="true">{store.flag}</span>
                    {store.name}
                  </span>
                  {store.featured ? (
                    <span className="shrink-0 rounded border border-cyan-300/40 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cyan-200">
                      Featured
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                  {store.countryName} · {store.currency}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300/85">
                  {store.notes}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sky-400/10 pt-2.5">
                <span className="flex flex-wrap gap-1">
                  {store.formats.map((format) => (
                    <span
                      key={format}
                      className="rounded border border-sky-400/15 bg-[#050B14]/80 px-1.5 py-0.5 font-mono text-[9px] text-slate-300"
                    >
                      {format}
                    </span>
                  ))}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-cyan-300 group-hover:text-white">
                  Buy here
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>

      <p className="border-t border-sky-400/15 bg-[#050B14]/60 px-5 py-3.5 font-mono text-[10px] leading-relaxed text-slate-500">
        Links use the book&rsquo;s ISBN (978-1967109081), so a shop that does not
        stock it still shows its own search results. Availability and price are
        set by each retailer.
      </p>
    </div>
  );
}

export default BookstoreDirectory;
