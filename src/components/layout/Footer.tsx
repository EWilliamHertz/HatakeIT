import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Lock, ArrowUpRight } from "lucide-react";

const FOOTER_ROUTES = [
  { href: "/", label: "Home" },
  { href: "/ai-solutions", label: "AI Solutions" },
  { href: "/portfolio", label: "Portfolio (Vercel Resume)" },
  { href: "/store", label: "Nordic Store" },
  { href: "/capabilities", label: "Capabilities & Stack" },
  { href: "/inquire", label: "Start a Project / Feedback" },
];

const STACK_TAGS = [
  "3D Animations",
  "Firebase",
  "Vercel",
  "Neon DB",
  "GitHub",
  "Antigravity",
  "Carbon",
];

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-sky-400/15 bg-[#040911] pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-sky-400/30 bg-[#050B14]">
                <Image
                  src="/images/hatake-it-icon.png"
                  alt="Hatake IT shield emblem"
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
              An anonymous Nordic software engineering and autonomous AI studio.
              Architecting resilient full-stack platforms, 60fps spatial WebGL
              interfaces, and source-attributed agentic systems.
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
              Studio Architecture
            </h2>
            <ul className="space-y-2.5">
              {FOOTER_ROUTES.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-300/85 transition-colors hover:text-cyan-300"
                  >
                    <span>{route.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 text-cyan-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Operations Status Column */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
              Engineering Telemetry
            </h2>
            <div className="rounded-xl border border-sky-400/15 bg-[#0B192C]/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">
                  Edge Status
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">
                  Region
                </span>
                <span className="font-mono text-[11px] text-sky-200">
                  Nordics / EU Edge
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">
                  Attribution
                </span>
                <span className="font-mono text-[11px] text-slate-300">
                  Hatake IT Studio
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Discreet Lock to /admin */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-sky-400/10 pt-6 sm:flex-row">
          <p className="text-center font-mono text-xs text-slate-400 sm:text-left">
            © 2026 Hatake IT — Nordic Technology. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] text-slate-500">
              Engineered by The Hatake IT Engineering Team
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
    </footer>
  );
}
