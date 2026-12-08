"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Database,
  Globe,
  GitBranch,
  Box,
  Sparkles,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { CORE_CAPABILITIES } from "@/data/capabilities";
import { INITIAL_PORTFOLIO_PROJECTS } from "@/data/portfolio";
import { RunicCircuitDivider, SectionEyebrow } from "@/components/ui/RunicDecor";
import TetrisGame from "@/components/ui/TetrisGame";
import GlimmerfallCardRail from "@/components/ui/GlimmerfallCardRail";

const CAPABILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "3d-animations": Box,
  firebase: ShieldCheck,
  vercel: Globe,
  "neon-db": Database,
  github: GitBranch,
  antigravity: Sparkles,
  carbon: Cpu,
};

export default function HomePage() {
  const [activeCapId, setActiveCapId] = useState<string>(CORE_CAPABILITIES[0].id);
  const featuredProjects = INITIAL_PORTFOLIO_PROJECTS.filter((p) => p.featured).slice(
    0,
    3
  );

  return (
    <div className="relative overflow-hidden">
      {/* =====================================================================
          1. FULL-VIEWPORT MOBILE-FIRST HERO SECTION
         ===================================================================== */}
      <section className="relative min-h-[calc(100dvh-4rem)] flex items-center py-10 sm:py-16 lg:py-20">
        {/* Ambient Nordic Glow */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px]"
          aria-hidden="true"
        />

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left / Top Hero Copy + Hatake IT Logo Lockup */}
            <div className="lg:col-span-7 flex flex-col items-start space-y-6">
              <SectionEyebrow
                tag="Hatake IT • Nordic Technology"
                code="SYS.2026 // AUTONOMOUS STUDIO"
              />

              {/* Uploaded Hatake IT — Nordic Technology Visual Brand Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative w-full max-w-[320px] sm:max-w-[380px] overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] p-2 shadow-ice-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#050B14]">
                  <Image
                    src="/images/hatake-it-logo.jpg"
                    alt="Hatake IT — Trusted IT Solutions Official Logo"
                    fill
                    priority
                    sizes="(max-width: 640px) 320px, 380px"
                    className="object-cover"
                  />
                </div>
              </motion.div>

              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1] metallic-heading">
                Nordic Precision. Autonomous AI &amp; Full-Stack Web Engineering.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
                The Hatake IT Engineering Team architects ultra-fast multi-page
                Next.js platforms, 60fps spatial 3D WebGL experiences, and
                production multi-agent AI systems engineered on{" "}
                <span className="font-mono text-cyan-300">Firebase</span>,{" "}
                <span className="font-mono text-cyan-300">Vercel</span>,{" "}
                <span className="font-mono text-cyan-300">Neon DB</span>,{" "}
                <span className="font-mono text-cyan-300">Antigravity</span>, and{" "}
                <span className="font-mono text-cyan-300">Carbon</span>.
              </p>

              {/* Dual Mobile-First CTAs */}
              <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row">
                <Link
                  href="/ai-solutions"
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 via-cyan-400/25 to-sky-500/30 px-6 py-3.5 text-sm font-semibold text-white shadow-ice-md transition-all hover:border-cyan-200 hover:shadow-ice-lg"
                >
                  <Cpu className="h-4 w-4 text-cyan-300" />
                  <span>Explore AI Solutions</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/portfolio"
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-sky-400/25 bg-[#0B192C]/75 px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition-all hover:border-cyan-300/50 hover:text-white"
                >
                  <span>View Live Portfolio</span>
                  <ArrowUpRight className="h-4 w-4 text-sky-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>

              {/* Studio Anonymity & Telemetry Strip */}
              <div className="grid w-full grid-cols-3 gap-3 border-t border-sky-400/15 pt-6 sm:max-w-lg">
                <div>
                  <p className="font-display text-xl font-bold text-white sm:text-2xl">
                    25+
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Live Vercel Platforms
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-cyan-300 sm:text-2xl">
                    60 FPS
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Mobile Spatial WebGL
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-white sm:text-2xl">
                    &lt; 45ms
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Global Edge TTFB
                  </p>
                </div>
              </div>
            </div>

            {/* Right / Interactive GlimmerFall TCG card deck */}
            <div className="lg:col-span-5">
              <div className="nordic-card relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden p-3 shadow-ice-md sm:aspect-[7/8] sm:max-w-[520px] sm:p-4">
                <div className="absolute top-3.5 left-4 z-20 flex items-center gap-2 rounded-full border border-[#F2A900]/40 bg-[#050B14]/85 px-3 py-1 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#F2A900] animate-pulse" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#F2C24A]">
                    GlimmerFall TCG // Interactive Deck
                  </span>
                </div>

                <div className="h-full w-full pt-9">
                  <GlimmerfallCardRail variant="hero" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Capabilities Ticker Bar */}
      <div className="border-y border-sky-400/15 bg-[#071324]/80 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 sm:justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
            Flagship Stack //
          </span>
          {CORE_CAPABILITIES.map((cap) => (
            <button
              key={cap.id}
              type="button"
              onClick={() => setActiveCapId(cap.id)}
              className={`font-mono text-xs transition-colors ${
                activeCapId === cap.id
                  ? "text-cyan-300 font-semibold"
                  : "text-slate-300/80 hover:text-white"
              }`}
            >
              ◈ {cap.name}
            </button>
          ))}
        </div>
      </div>

      <RunicCircuitDivider className="mt-6" />

      {/* =====================================================================
          2. INTERACTIVE CAPABILITIES GRID (7 CORE PILLARS)
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <SectionEyebrow tag="Core Engineering Stack" code="7 PILLARS" />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              Unified Infrastructure. Zero Compromises.
            </h2>
          </div>
          <Link
            href="/capabilities"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
          >
            <span>Open System Visualizer</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_CAPABILITIES.map((cap, index) => {
            const Icon = CAPABILITY_ICONS[cap.id] || Terminal;
            const isSelected = activeCapId === cap.id;
            return (
              <motion.button
                key={cap.id}
                type="button"
                onClick={() => setActiveCapId(cap.id)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.04 }}
                className={`nordic-card nordic-card-hover metallic-sheen flex flex-col justify-between p-5 text-left ${
                  index === 6 ? "sm:col-span-2 lg:col-span-2" : ""
                } ${
                  isSelected
                    ? "border-cyan-300/60 bg-[#0D213A]/90 shadow-ice-sm"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14]/80 text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-sky-400/20 bg-[#050B14]/70 px-2.5 py-1 font-mono text-[10px] text-sky-300">
                      {cap.metric}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold text-white">
                    {cap.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-cyan-300/90">
                    {cap.tagline}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300/85">
                    {cap.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-sky-400/10 pt-3">
                  {cap.protocols.map((p) => (
                    <span
                      key={p}
                      className="rounded bg-[#050B14]/80 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <RunicCircuitDivider />

      {/* =====================================================================
          3. FEATURED WORK PREVIEW (3 HIGHLIGHTED DEPLOYMENTS)
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <SectionEyebrow tag="Live Production Resume" code="VERCEL EDGE" />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              Featured Production Deployments
            </h2>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C]/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-cyan-200 transition-all hover:border-cyan-300 hover:text-white"
          >
            <span>Explore Full Vercel Portfolio</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="nordic-card nordic-card-hover metallic-sheen flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-cyan-400/25 bg-sky-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    {project.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-white">
                  {project.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300/85">
                  {project.summary}
                </p>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 px-3.5 py-2 font-mono text-[11px] text-sky-200">
                  ⚡ {project.metrics}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-sky-400/15 bg-[#050B14]/80 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-sky-400/15 pt-4">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:text-cyan-200"
                  >
                    <span>Launch Live Platform</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href="/portfolio"
                    className="font-mono text-[11px] text-slate-400 hover:text-white"
                  >
                    Specs →
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. INTERACTIVE NORDIC BLOCKFALL
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <SectionEyebrow tag="Interactive // System Test" code="BLOCKFALL v1.0" />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              Nordic Blockfall. Engineered Between Builds.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-base">
              A small, fully client-side game running on the same interaction
              budget as the rest of this site. Desktop uses WASD or arrow keys;
              touch devices get an analog stick.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-[#050B14]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse" />
            No dependencies · 60 FPS
          </span>
        </div>

        <div className="mt-8">
          <TetrisGame />
        </div>
      </section>

      {/* =====================================================================
          5. FOUNDER
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="nordic-card metallic-sheen grid grid-cols-1 gap-7 p-6 sm:p-8 md:grid-cols-[280px_1fr] md:items-center">
          <div className="relative aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14]">
            <Image
              src="/images/founder-ernst-william-hertz.jpeg"
              alt="Ernst-William Hertz, founder of Hatake IT, holding a Shiba Inu"
              fill
              sizes="(max-width: 768px) 100vw, 280px"
              className="object-cover"
            />
          </div>

          <div className="space-y-4">
            <SectionEyebrow tag="Founder // Direct Line" code="HATAKE IT" />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              Ernst-William Hertz
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
              Founder · Sweden
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
              Hatake IT is a founder-led studio. Ernst-William designs, builds
              and ships the platforms in this portfolio himself — Next.js front
              ends, Firebase back ends, and the AI workflows that keep them
              maintained.
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
              No account managers, no hand-offs. You talk directly to the person
              writing the code.
            </p>
            <Link
              href="/inquire"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300/60 bg-sky-500/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-sky-500/35"
            >
              <span>Talk to the Founder</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. DIRECT INQUIRY BANNER
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="nordic-card relative overflow-hidden border-cyan-300/35 bg-gradient-to-br from-[#0B192C]/95 via-[#071527]/95 to-[#050B14] p-7 sm:p-12 shadow-ice-md">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                Direct Engineering Dispatch
              </span>
              <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
                Ready to Architect Your Next Autonomous System or Web Platform?
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Collaborate directly with The Hatake IT Engineering Team. No
                account managers, no bloated agency layers — pure Nordic
                engineering execution.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                href="/inquire"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-7 py-3.5 text-sm font-semibold text-white shadow-ice-md transition-all hover:shadow-ice-lg"
              >
                <span>Start a Project Inquiry</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ai-solutions"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-6 py-3.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white"
              >
                <span>Review AI Architectures</span>
              </Link>
              <Link
                href="/store"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-6 py-3.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-300/50 hover:text-white"
              >
                <span>Shop Hardware &amp; Services</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
