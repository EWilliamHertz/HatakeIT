import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import { RunicCircuitDivider, SectionEyebrow } from "@/components/ui/RunicDecor";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const ROUTES = [
  {
    href: "/portfolio",
    label: "Portfolio",
    detail: "25 live deployments, each linked to its URL",
  },
  {
    href: "/pricing",
    label: "Rate card",
    detail: "Fixed-scope builds, care plans and hourly work",
  },
  {
    href: "/store",
    label: "Store",
    detail: "Peripherals from Swedish stock and site packages",
  },
];

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <SectionEyebrow tag="404" code="ROUTE NOT DEPLOYED" />

      <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.3em] text-slate-500">
        Signal lost · no route matches this path
      </p>

      <h1 className="mt-3 font-display text-4xl font-bold leading-tight metallic-heading sm:text-6xl">
        This page never shipped.
      </h1>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300/90 sm:text-base">
        The URL is wrong, or it pointed at something that has since been retired.
        Everything below is live right now.
      </p>

      <RunicCircuitDivider className="my-2 w-full" />

      <nav aria-label="Suggested destinations" className="w-full space-y-2.5">
        {ROUTES.map((route) => (
          <Link
            key={route.href}
            href={route.href}
            className="group flex items-center justify-between gap-4 rounded-xl border border-sky-400/15 bg-[#0B192C]/70 px-4 py-3.5 text-left transition-colors hover:border-cyan-300/45 hover:bg-[#0B192C]/90"
          >
            <span>
              <span className="block text-sm font-semibold text-white">
                {route.label}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">
                {route.detail}
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-sky-400/60 transition-colors group-hover:text-cyan-300" />
          </Link>
        ))}
      </nav>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 px-6 py-3 text-sm font-semibold text-white shadow-ice-sm transition-all hover:border-cyan-300 hover:from-sky-500/45 hover:to-cyan-400/35"
        >
          <ArrowLeft className="h-4 w-4 text-cyan-300" />
          Back to the homepage
        </Link>
        <Link
          href="/inquire"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#0B192C]/70 px-6 py-3 font-mono text-xs uppercase tracking-wider text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
        >
          <Compass className="h-4 w-4 text-cyan-300" />
          Start a project
        </Link>
      </div>
    </div>
  );
}
