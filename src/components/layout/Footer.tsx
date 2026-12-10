"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Lock, ArrowUpRight } from "lucide-react";
import { FOOTER_COPY } from "@/i18n/ui";
import {
  LOCALE_HOMES,
  localeFromPathname,
  localizedPath,
} from "@/i18n/locales";

// Two lists, side by side: the studio's work first, then who it is and how to
// start. Order matters — the first five fill the left column.
const FOOTER_ROUTE_HREFS = [
  "/",
  "/ai-solutions",
  "/portfolio",
  "/store",
  "/pricing",
  "/capabilities",
  "/memo",
  "/inquire",
  "/investor",
  "/investor/terms",
  "/privacy",
  "/memoirs",
];
const FOOTER_COLUMN_SIZE = 5;

const STACK_TAGS = [
  "Firebase",
  "Vercel",
  "Neon DB",
  "GitHub",
  "Antigravity",
  "Gemini",
];

export function Footer() {
  const pathname = usePathname() || "/";
  const locale = localeFromPathname(pathname);
  const copy = FOOTER_COPY[locale];
  const homeHref = LOCALE_HOMES[locale];
  // /memoirs is an English-only route that lives at the root in every locale,
  // so it must not be rewritten to /sv/memoirs or /zh/memoirs (which do not
  // exist). Every other footer route is localised as usual.
  const footerRoutes = FOOTER_ROUTE_HREFS.map((href) => ({
    href: href === "/memoirs" ? href : localizedPath(href, locale),
    label: copy.routes[href] || href,
  }));

  // Rendered only when actually set — a placeholder org number is worse than none.
  const legalLine = [
    process.env.NEXT_PUBLIC_ORG_NUMBER
      ? `Org.nr ${process.env.NEXT_PUBLIC_ORG_NUMBER}`
      : null,
    process.env.NEXT_PUBLIC_VAT_NUMBER
      ? `VAT ${process.env.NEXT_PUBLIC_VAT_NUMBER}`
      : null,
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS || null,
  ].filter(Boolean) as string[];

  return (
    <footer className="relative mt-20 border-t border-sky-400/15 bg-[#040911] pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href={homeHref} className="inline-flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-sky-400/30 bg-[#050B14]">
                <Image
                  src="/images/hatake-it-mark-2026.png"
                  alt="Hatake.IT — Trusted IT Solutions shield emblem"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold tracking-[0.14em] metallic-heading">
                  HATAKE IT
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-300/80">
                  Nordic Technology
                </p>
              </div>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              {copy.description}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-sky-400/15 bg-[#0B192C]/70 px-2.5 py-1 font-mono text-[10px] text-sky-200/85"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Sitemap Column */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
              {copy.architectureHeading}
            </h2>
            <div className="grid grid-cols-2 gap-x-4">
              {[
                footerRoutes.slice(0, FOOTER_COLUMN_SIZE),
                footerRoutes.slice(FOOTER_COLUMN_SIZE),
              ].map((column, columnIndex) => (
                <ul key={columnIndex} className="space-y-2.5">
                  {column.map((route) => (
                    <li key={route.href}>
                      <Link
                        href={route.href}
                        className="group inline-flex items-start gap-1.5 text-sm leading-snug text-slate-300/85 transition-colors hover:text-cyan-300"
                      >
                        <span>{route.label}</span>
                        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 text-cyan-300" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>

          {/* Operations Status Column */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
              {copy.telemetryHeading}
            </h2>
            <div className="rounded-xl border border-sky-400/15 bg-[#0B192C]/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">
                  {copy.edgeStatus}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  {copy.operational}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">
                  {copy.region}
                </span>
                <span className="font-mono text-[11px] text-sky-200">
                  {copy.regionValue}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">
                  {copy.attribution}
                </span>
                <span className="font-mono text-[11px] text-slate-300">
                  Hatake IT Studio
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Company Details + Discreet Lock to /admin */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-sky-400/10 pt-6 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="font-mono text-xs text-slate-400">
              © 2026 {process.env.NEXT_PUBLIC_COMPANY_NAME || "Hatake IT"}. All
              rights reserved.
            </p>
            {legalLine.length > 0 ? (
              <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-slate-500">
                {legalLine.join(" · ")}
                {" · "}
                <a
                  href="mailto:hello@hatake.it"
                  className="text-slate-400 underline decoration-slate-600 underline-offset-2 hover:text-cyan-300"
                >
                  hello@hatake.it
                </a>
              </p>
            ) : (
              <p className="mt-1.5 font-mono text-[11px] text-slate-500">
                <a
                  href="mailto:hello@hatake.it"
                  className="text-slate-400 underline decoration-slate-600 underline-offset-2 hover:text-cyan-300"
                >
                  hello@hatake.it
                </a>
                {" · "}
                <Link href="/privacy" className="hover:text-cyan-300">
                  {copy.privacy}
                </Link>
              </p>
            )}
          </div>
          <div className="flex flex-col items-center gap-2.5 sm:items-end">
            {/* The only entry point to /board on the whole site. */}
            <Link
              href={localizedPath("/board", locale)}
              className="group inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-[#0B192C]/60 px-3 py-1.5 font-mono text-[11px] text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
            >
              <span>{copy.boardLink}</span>
              <ArrowUpRight className="h-3 w-3 text-cyan-300" />
            </Link>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] text-slate-500">
                {copy.builtIn}
              </span>
              <Link
                href="/admin"
                aria-label="Protected Hatake IT Admin & AI Academy"
                title="Hatake IT Engineering Admin"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/15 bg-[#0B192C]/60 text-slate-400 transition-all hover:border-cyan-300/50 hover:text-cyan-300"
              >
                <Lock className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
