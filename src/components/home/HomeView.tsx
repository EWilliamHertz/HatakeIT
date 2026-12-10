"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Database,
  Globe,
  GitBranch,
  Sparkles,
  ShieldCheck,
  Terminal,
  Play,
  X,
} from "lucide-react";
import { CORE_CAPABILITIES } from "@/data/capabilities";
import { INITIAL_PORTFOLIO_PROJECTS } from "@/data/portfolio";
import { RunicCircuitDivider, SectionEyebrow } from "@/components/ui/RunicDecor";
import TetrisGame from "@/components/ui/TetrisGame";
import GlimmerfallCardRail from "@/components/ui/GlimmerfallCardRail";
import { FounderMemo } from "@/components/ui/FounderMemo";
import CapabilitiesTutorial from "@/components/capabilities/CapabilitiesTutorial";
import { HOME_COPY } from "@/i18n/home";
import { HTML_LANG, type Locale } from "@/i18n/locales";

const CAPABILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  firebase: ShieldCheck,
  vercel: Globe,
  "neon-db": Database,
  github: GitBranch,
  antigravity: Sparkles,
  carbon: Cpu,
};

const CLIENTS = [
  { slug: "diniedesign", name: "Dinie Design" },
  { slug: "mtndekor", name: "MTN DEKOR" },
  { slug: "premiumleaf", name: "PremiumLeaf" },
  { slug: "kampabo-se", name: "Kämpabo" },
  { slug: "urhund", name: "Urhund" },
];

export function HomeView({ locale }: { locale: Locale }) {
  const copy = HOME_COPY[locale];
  const [activeCapId, setActiveCapId] = useState<string>(CORE_CAPABILITIES[0].id);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [founderPhotoOpen, setFounderPhotoOpen] = useState(false);
  const [brandLogoOpen, setBrandLogoOpen] = useState(false);
  const featuredProjects = INITIAL_PORTFOLIO_PROJECTS.filter((p) => p.featured).slice(0, 3);

  // Localised routes share one root layout, so <html lang> is corrected here.
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = HTML_LANG[locale];
    return () => {
      document.documentElement.lang = previous;
    };
  }, [locale]);

  useEffect(() => {
    if (!founderPhotoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFounderPhotoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [founderPhotoOpen]);

  useEffect(() => {
    if (!brandLogoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBrandLogoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [brandLogoOpen]);

  return (
    <div className="relative overflow-hidden">
      {/* 1. HERO */}
      <section className="relative min-h-[calc(100dvh-4rem)] flex items-center py-10 sm:py-16 lg:py-20">
        <div
          className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px]"
          aria-hidden="true"
        />

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7 flex flex-col items-start space-y-6">
              <SectionEyebrow tag={copy.hero.eyebrowTag} code={copy.hero.eyebrowCode} />

              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1] metallic-heading">
                {copy.hero.title}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
                {copy.hero.lead}
              </p>

              <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row">
                <Link
                  href="/inquire"
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 via-cyan-400/25 to-sky-500/30 px-6 py-3.5 text-sm font-semibold text-white shadow-ice-md transition-all hover:border-cyan-200 hover:shadow-ice-lg"
                >
                  <Cpu className="h-4 w-4 text-cyan-300" />
                  <span>{copy.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/portfolio"
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-sky-400/25 bg-[#0B192C]/75 px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition-all hover:border-cyan-300/50 hover:text-white"
                >
                  <span>{copy.hero.secondaryCta}</span>
                  <ArrowUpRight className="h-4 w-4 text-sky-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>

              <p className="font-mono text-[11px] leading-relaxed text-slate-400">
                {copy.hero.pricePrefix}{" "}
                <Link
                  href="/store"
                  className="text-cyan-300 underline decoration-cyan-300/30 underline-offset-2 hover:text-cyan-200"
                >
                  {copy.hero.priceLink}
                </Link>
                {copy.hero.priceSuffix}
              </p>

              <div className="grid w-full grid-cols-3 gap-3 border-t border-sky-400/15 pt-6 sm:max-w-lg">
                {copy.stats.map((stat, index) => (
                  <div key={stat.label}>
                    <p
                      className={`font-display text-xl font-bold sm:text-2xl ${
                        index === 1 ? "text-cyan-300" : "text-white"
                      }`}
                    >
                      {stat.value}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setBrandLogoOpen(true)}
                className="group inline-flex items-center gap-2.5 rounded-xl border border-sky-400/20 bg-[#050B14]/70 px-3 py-2 text-left transition-colors hover:border-cyan-300/50"
              >
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-sky-400/25">
                  <Image
                    src="/images/hatake-it-brand-2026.jpg"
                    alt="Hatake.IT — Trusted IT Solutions logo"
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 group-hover:text-cyan-200">
                  {copy.hero.brandButton}
                </span>
              </button>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="nordic-card relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden p-3 shadow-ice-md sm:aspect-[7/8] sm:max-w-[520px] sm:p-4">
                <div className="absolute top-3.5 left-4 z-20 flex items-center gap-2 rounded-full border border-[#F2A900]/40 bg-[#050B14]/85 px-3 py-1 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#F2A900] animate-pulse" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#F2C24A]">
                    {copy.rail.badge}
                  </span>
                </div>

                <div className="h-full w-full pt-9">
                  <GlimmerfallCardRail variant="hero" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTutorialOpen(true)}
                className="group flex min-h-[50px] w-full max-w-[440px] mx-auto items-center justify-between gap-3 rounded-xl border border-[#F2A900]/45 bg-[#F2A900]/10 px-4 py-3 text-left transition-colors hover:border-[#F2A900] hover:bg-[#F2A900]/15 sm:max-w-[520px]"
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F2A900]/50 bg-[#050B14] text-[#F2C24A]">
                    <Play className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="block font-display text-sm font-bold text-white">
                      {copy.rail.tutorialTitle}
                    </span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#F2C24A]/80">
                      {copy.rail.tutorialMeta}
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#F2C24A] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Brand logo lightbox */}
      <AnimatePresence>
        {brandLogoOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBrandLogoOpen(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
          >
            <div aria-hidden="true" className="absolute inset-0 bg-[#050B14]/90 backdrop-blur-sm" />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="brand-logo-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-cyan-300/40 bg-[#081526]/98 p-3 shadow-ice-lg backdrop-blur-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-4"
            >
              <div className="flex shrink-0 items-center justify-between gap-4 pb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                    Brand // Hatake IT
                  </span>
                  <h3
                    id="brand-logo-title"
                    className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl"
                  >
                    HATAKE IT — Nordic Technology
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBrandLogoOpen(false)}
                  aria-label="Close brand logo"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] p-2">
                <Image
                  src="/images/hatake-it-brand-2026.jpg"
                  alt="Hatake.IT — Trusted IT Solutions Official Logo"
                  width={1600}
                  height={900}
                  sizes="(max-width: 768px) 100vw, 1024px"
                  className="h-auto max-h-[calc(100dvh-12rem)] w-auto max-w-full rounded-xl object-contain"
                  priority
                />
              </div>

              <p className="shrink-0 px-1 pt-3 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Nordic Technology — click outside or press Esc to close
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Client production strip */}
      <section className="border-b border-sky-400/10 bg-[#040911]/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
            {copy.clients.label}
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {CLIENTS.map((client) => (
              <li key={client.slug}>
                <Link
                  href={`/portfolio#${client.slug}`}
                  className="font-display text-sm font-semibold text-slate-300 transition-colors hover:text-cyan-300"
                >
                  {client.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Capability ticker */}
      <div className="border-y border-sky-400/15 bg-[#071324]/80 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 sm:justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
            {copy.stack.label}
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

      {/* 2. Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <SectionEyebrow tag={copy.capabilities.tag} code={copy.capabilities.code} />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              {copy.capabilities.title}
            </h2>
          </div>
          <Link
            href="/capabilities"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
          >
            <span>{copy.capabilities.link}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_CAPABILITIES.map((cap, index) => {
            const Icon = CAPABILITY_ICONS[cap.id] || Terminal;
            const isSelected = activeCapId === cap.id;
            const cardCopy = copy.capabilities.cards[cap.id] ?? {
              tagline: cap.tagline,
              description: cap.description,
            };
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
                  index === 5 ? "sm:col-span-2 lg:col-span-2" : ""
                } ${isSelected ? "border-cyan-300/60 bg-[#0D213A]/90 shadow-ice-sm" : ""}`}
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

                  <h3 className="mt-4 font-display text-lg font-bold text-white">{cap.name}</h3>
                  <p className="mt-0.5 font-mono text-[11px] text-cyan-300/90">
                    {cardCopy.tagline}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300/85">
                    {cardCopy.description}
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

      {/* 3. Featured work */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <SectionEyebrow tag={copy.work.tag} code={copy.work.code} />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              {copy.work.title}
            </h2>
            {copy.work.note ? (
              <p className="font-mono text-[11px] text-slate-500">{copy.work.note}</p>
            ) : null}
          </div>
          <Link
            href="/portfolio"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C]/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-cyan-200 transition-all hover:border-cyan-300 hover:text-white"
          >
            <span>{copy.work.cta}</span>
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
                    {copy.work.live}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-white">{project.title}</h3>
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
                    <span>{copy.work.launch}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <Link href="/portfolio" className="font-mono text-[11px] text-slate-400 hover:text-white">
                    {copy.work.specs}
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 3.5 Engagement process — how a project actually runs */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-3">
            <SectionEyebrow tag={copy.process.tag} code={copy.process.code} />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              {copy.process.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300/85 sm:text-base">
              {copy.process.body}
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C]/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-cyan-200 transition-all hover:border-cyan-300 hover:text-white"
          >
            <span>{copy.process.cta}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.process.steps.map((step, index) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="nordic-card nordic-card-hover metallic-sheen relative flex flex-col p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-display text-2xl font-bold text-cyan-300/80"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-sky-400/25 bg-[#050B14]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  {step.meta}
                </span>
              </div>

              <h3 className="mt-4 font-display text-lg font-bold text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300/85">{step.body}</p>

              {index < copy.process.steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-[9px] top-1/2 hidden h-4 w-4 -translate-y-1/2 rotate-45 border-r border-t border-cyan-300/40 bg-[#0B192C] lg:block"
                />
              ) : null}
            </motion.li>
          ))}
        </ol>
      </section>

      {/* 4. Network & sourcing — the personal, non-software advantage */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="nordic-card metallic-sheen relative overflow-hidden border-[#F2A900]/30 bg-gradient-to-br from-[#0B192C]/95 via-[#0A1424]/95 to-[#050B14] p-6 sm:p-9">
          <div
            className="pointer-events-none absolute -left-24 -bottom-24 h-64 w-64 rounded-full bg-[#F2A900]/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div className="space-y-4">
              <SectionEyebrow tag={copy.network.tag} code={copy.network.code} />
              <h2 className="font-display text-2xl font-bold leading-snug sm:text-3xl lg:text-[2.1rem] metallic-heading">
                {copy.network.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
                {copy.network.body}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-6">
              <ul className="space-y-3">
                {copy.network.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#F2A900]/45 bg-[#F2A900]/10 text-[#F2C24A]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-sm leading-relaxed text-slate-300/85">{point}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/inquire"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-xl border border-[#F2A900]/60 bg-[#F2A900]/15 px-6 py-3 text-sm font-semibold text-[#F7DA8A] transition-colors hover:border-[#F2A900] hover:bg-[#F2A900]/25"
              >
                <span>{copy.network.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Founder memo */}
      <section id="founder-memo" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-3">
          <SectionEyebrow tag={copy.memo.tag} code={copy.memo.code} />
          <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
            {copy.memo.title}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/85 sm:text-base">{copy.memo.body}</p>
        </div>
        <div className="mt-6">
          <FounderMemo />
        </div>

        <div className="mt-5 rounded-xl border border-cyan-300/25 bg-cyan-400/[0.06] px-4 py-3">
          <p className="text-sm leading-relaxed text-cyan-100">{copy.memo.hint}</p>
        </div>
      </section>

      {/* 6. Blockfall */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <SectionEyebrow tag={copy.blockfall.tag} code={copy.blockfall.code} />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              {copy.blockfall.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/85 sm:text-base">
              {copy.blockfall.body}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-[#050B14]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse" />
            {copy.blockfall.badge}
          </span>
        </div>

        <div className="mt-8">
          <TetrisGame />
        </div>
      </section>

      {/* 7. Founder */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="nordic-card metallic-sheen grid grid-cols-1 gap-7 p-6 sm:p-8 md:grid-cols-[280px_1fr] md:items-center">
          <button
            type="button"
            onClick={() => setFounderPhotoOpen(true)}
            aria-label="Open full-screen photo of Ernst-William Hertz, founder of Hatake IT"
            className="group relative aspect-[3/4] w-full max-w-[280px] cursor-zoom-in overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] transition-colors hover:border-cyan-300/60"
          >
            <Image
              src="/images/founder-ernst-william-hertz.jpeg"
              alt="Ernst-William Hertz, founder of Hatake IT, holding a Shiba Inu"
              fill
              sizes="(max-width: 768px) 100vw, 280px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-[#050B14]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-200 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              View photo
            </span>
          </button>

          <div className="space-y-4">
            <SectionEyebrow tag={copy.founder.tag} code={copy.founder.code} />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              Ernst-William Hertz
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
              {copy.founder.role}
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
              {copy.founder.p1}
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
              {copy.founder.p2}
            </p>
            <Link
              href="/inquire"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300/60 bg-sky-500/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-sky-500/35"
            >
              <span>{copy.founder.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Founder photo lightbox */}
      <AnimatePresence>
        {founderPhotoOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFounderPhotoOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          >
            <div aria-hidden="true" className="absolute inset-0 bg-[#050B14]/90 backdrop-blur-sm" />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="founder-photo-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-cyan-300/40 bg-[#081526]/98 p-3 shadow-ice-lg backdrop-blur-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-4"
            >
              <div className="flex shrink-0 items-center justify-between gap-4 pb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                    Founder // Hatake IT
                  </span>
                  <h3
                    id="founder-photo-title"
                    className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl"
                  >
                    Ernst-William Hertz
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFounderPhotoOpen(false)}
                  aria-label="Close founder photo"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] p-2">
                <Image
                  src="/images/founder-ernst-william-hertz.jpeg"
                  alt="Ernst-William Hertz, founder of Hatake IT, holding a Shiba Inu"
                  width={1200}
                  height={1600}
                  sizes="(max-width: 768px) 100vw, 1024px"
                  className="h-auto max-h-[calc(100dvh-12rem)] w-auto max-w-full rounded-xl object-contain"
                  priority
                />
              </div>

              <p className="shrink-0 px-1 pt-3 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Founder · Sweden — click outside or press Esc to close
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* 8. Inquiry banner */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="nordic-card relative overflow-hidden border-cyan-300/35 bg-gradient-to-br from-[#0B192C]/95 via-[#071527]/95 to-[#050B14] p-7 sm:p-12 shadow-ice-md">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                {copy.inquiry.eyebrow}
              </span>
              <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
                {copy.inquiry.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {copy.inquiry.body}
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:items-start">
              <Link
                href="/inquire"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-7 py-3.5 text-sm font-semibold text-white shadow-ice-md transition-all hover:shadow-ice-lg sm:w-auto"
              >
                <span>{copy.inquiry.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] text-slate-400">
                <Link href="/store" className="hover:text-cyan-300">
                  {copy.inquiry.storeLink}
                </Link>
                <Link href="/pricing" className="hover:text-cyan-300">
                  {copy.inquiry.pricingLink}
                </Link>
                <Link href="/ai-solutions" className="hover:text-cyan-300">
                  {copy.inquiry.aiLink}
                </Link>
                <a href="mailto:hello@hatake.it" className="hover:text-cyan-300">
                  {copy.inquiry.mail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CapabilitiesTutorial open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </div>
  );
}
