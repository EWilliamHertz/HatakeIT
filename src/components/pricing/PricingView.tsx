"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock,
  CreditCard,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
  Wrench,
} from "lucide-react";
import { RunicCircuitDivider, SectionEyebrow } from "@/components/ui/RunicDecor";
import { TiltCard } from "@/components/ui/TiltCard";
import PricingShards from "@/components/three/PricingShards";
import { PRICING_COPY } from "@/i18n/pricing";
import { HTML_LANG, localizedPath, type Locale } from "@/i18n/locales";
import {
  CARE_PLANS,
  HARDWARE_PLAN_IDS,
  HOURLY_PLANS,
  SERVICE_PLANS,
  hardwareLine,
  planPrice,
  type PricingPlan,
} from "@/data/pricing";

const PLAN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  audit: BadgeCheck,
  landing: Sparkles,
  storefront: Layers,
  "care-basic": ShieldCheck,
  "care-studio": Wrench,
  "care-partner": CreditCard,
  hourly: Timer,
  "day-rate": Clock,
};

function PriceTag({
  plan,
  locale,
  compact = false,
}: {
  plan: PricingPlan;
  locale: Locale;
  compact?: boolean;
}) {
  const copy = PRICING_COPY[locale];
  return (
    <div className="flex items-end gap-1.5">
      <span className={`font-display font-bold text-white ${compact ? "text-xl" : "text-3xl"}`}>
        {planPrice(plan)}
      </span>
      <span className="pb-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
        {copy.units[plan.unit]}
      </span>
    </div>
  );
}

export function PricingView({ locale }: { locale: Locale }) {
  const copy = PRICING_COPY[locale];
  const storeHref = localizedPath("/store", locale);
  const inquireHref = localizedPath("/inquire", locale);
  const capabilitiesHref = localizedPath("/capabilities", locale);

  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = HTML_LANG[locale];
    return () => {
      document.documentElement.lang = previous;
    };
  }, [locale]);

  return (
    <div className="relative overflow-hidden">
      {/* HERO */}
      <section className="relative py-10 sm:py-16">
        <div
          className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[120px]"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <SectionEyebrow tag={copy.eyebrowTag} code={copy.eyebrowCode} />
              <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl metallic-heading">
                {copy.title}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
                {copy.lead}
              </p>
              <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
                <Link
                  href={inquireHref}
                  className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 via-cyan-400/25 to-sky-500/30 px-6 py-3.5 text-sm font-semibold text-white shadow-ice-md hover:border-cyan-200 hover:shadow-ice-lg"
                >
                  <span>{copy.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href={storeHref}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-sky-400/25 bg-[#0B192C]/75 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:border-cyan-300/50 hover:text-white"
                >
                  <span>{copy.secondaryCta}</span>
                  <ArrowUpRight className="h-4 w-4 text-sky-300" />
                </Link>
              </div>

              <div className="grid w-full grid-cols-3 gap-3 border-t border-sky-400/15 pt-5 sm:max-w-lg">
                {copy.stats.map((stat, index) => (
                  <div key={stat.label}>
                    <p className={`font-display text-lg font-bold sm:text-xl ${index === 1 ? "text-cyan-300" : "text-white"}`}>
                      {stat.value}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="nordic-card relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden p-4 shadow-ice-md">
                <div className="absolute left-4 top-4 z-20 flex items-center gap-2 rounded-full border border-[#F2A900]/40 bg-[#050B14]/85 px-3 py-1 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#F2A900] animate-pulse" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#F2C24A]">
                    Fixed scope // SEK
                  </span>
                </div>
                <div className="h-full w-full pt-8">
                  <PricingShards />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RunicCircuitDivider />

      {/* FIXED SCOPE TIERS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <SectionEyebrow tag={copy.tiers.tag} code={copy.tiers.code} />
          <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
            {copy.tiers.title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90">{copy.tiers.intro}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SERVICE_PLANS.map((plan, index) => {
            const planCopy = copy.plans[plan.id];
            const Icon = PLAN_ICONS[plan.id] || Sparkles;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
              >
                <TiltCard className="h-full">
                  <div
                    className={`nordic-card flex h-full flex-col p-5 ${
                      plan.highlight ? "border-cyan-300/50 bg-[#0D213A]/85 shadow-ice-sm" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14]/80 text-cyan-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      {planCopy?.badge ? (
                        <span className="rounded-full border border-[#F2A900]/40 bg-[#F2A900]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F2C24A]">
                          {planCopy.badge}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-4 font-display text-lg font-bold text-white">
                      {planCopy?.name ?? plan.id}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300/85">
                      {planCopy?.blurb ?? ""}
                    </p>

                    <div className="mt-4 border-y border-sky-400/12 py-3">
                      <PriceTag plan={plan} locale={locale} />
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        {copy.tiers.detail}: {plan.deliveryTime}
                      </p>
                    </div>

                    <ul className="mt-4 flex-1 space-y-2">
                      {(planCopy?.features ?? []).map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300/90">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={storeHref}
                      className="mt-5 inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-sky-400/30 bg-[#050B14]/80 px-4 text-xs font-semibold uppercase tracking-wider text-cyan-100 hover:border-cyan-300 hover:text-white"
                    >
                      {copy.tiers.buy}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
        <p className="mt-4 font-mono text-[11px] text-slate-500">{copy.vatNote}</p>
      </section>

      {/* CARE PLANS */}
      <section className="border-y border-sky-400/10 bg-[#040911]/70 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-3">
            <SectionEyebrow tag={copy.care.tag} code={copy.care.code} />
            <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
              {copy.care.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90">{copy.care.intro}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {CARE_PLANS.map((plan, index) => {
              const planCopy = copy.plans[plan.id];
              const Icon = PLAN_ICONS[plan.id] || ShieldCheck;
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                >
                  <TiltCard className="h-full" intensity={6}>
                    <div
                      className={`nordic-card flex h-full flex-col p-5 ${
                        plan.highlight ? "border-[#F2A900]/50 bg-[#12191F]/90 shadow-ice-sm" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-400/25 bg-[#050B14]/80 text-cyan-300">
                          <Icon className="h-4 w-4" />
                        </span>
                        {planCopy?.badge ? (
                          <span className="rounded-full border border-cyan-300/40 bg-cyan-400/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-200">
                            {planCopy.badge}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-3.5 font-display text-lg font-bold text-white">
                        {planCopy?.name ?? plan.id}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300/85">
                        {planCopy?.blurb ?? ""}
                      </p>
                      <div className="mt-3.5">
                        <PriceTag plan={plan} locale={locale} compact />
                      </div>
                      <ul className="mt-3.5 flex-1 space-y-2">
                        {(planCopy?.features ?? []).map((feature) => (
                          <li key={feature} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300/90">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F2C24A]" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={inquireHref}
                        className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B14]/70 px-4 font-mono text-[11px] uppercase tracking-wider text-sky-200 hover:border-cyan-300 hover:text-white"
                      >
                        {copy.care.cta}
                      </Link>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
          <p className="mt-4 font-mono text-[11px] text-slate-500">{copy.care.note}</p>
        </div>
      </section>

      {/* HOURLY + HARDWARE */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <SectionEyebrow tag={copy.hourly.tag} code={copy.hourly.code} />
            <h2 className="font-display text-2xl font-bold metallic-heading sm:text-3xl">
              {copy.hourly.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300/90">{copy.hourly.intro}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {HOURLY_PLANS.map((plan) => {
                const planCopy = copy.plans[plan.id];
                return (
                  <TiltCard key={plan.id} intensity={5}>
                    <div className="nordic-card h-full p-4">
                      <p className="font-display text-sm font-bold text-white">
                        {planCopy?.name ?? plan.id}
                      </p>
                      <div className="mt-2">
                        <PriceTag plan={plan} locale={locale} compact />
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                        {planCopy?.blurb ?? ""}
                      </p>
                      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        {plan.deliveryTime}
                      </p>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
            <Link
              href={inquireHref}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-cyan-300/50 bg-sky-500/15 px-5 text-xs font-semibold uppercase tracking-wider text-cyan-100 hover:border-cyan-200 hover:text-white"
            >
              {copy.hourly.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <p className="font-mono text-[11px] text-slate-500">{copy.hourly.note}</p>
          </div>

          <div className="space-y-4">
            <SectionEyebrow tag={copy.hardware.tag} code={copy.hardware.code} />
            <h2 className="font-display text-2xl font-bold metallic-heading sm:text-3xl">
              {copy.hardware.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300/90">{copy.hardware.intro}</p>
            <ul className="divide-y divide-sky-400/10 rounded-2xl border border-sky-400/15 bg-[#0B192C]/60">
              {HARDWARE_PLAN_IDS.map((productId) => {
                const line = hardwareLine(productId);
                if (!line) return null;
                return (
                  <li key={productId} className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="text-xs leading-snug text-slate-200">{line.name}</span>
                    <span className="shrink-0 font-display text-sm font-bold text-cyan-200">
                      {planPrice({ priceSek: line.priceSek })}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link
              href={storeHref}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-5 text-xs font-semibold uppercase tracking-wider text-sky-200 hover:border-cyan-300 hover:text-white"
            >
              {copy.hardware.cta}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="nordic-card border-cyan-300/35 bg-[#0D213A]/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                {copy.closing.title}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90">
                {copy.closing.body}
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <Link
                href={inquireHref}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-5 text-sm font-semibold text-white shadow-ice-sm"
              >
                {copy.closing.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={capabilitiesHref}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-5 text-sm font-semibold text-slate-200 hover:border-cyan-300/60 hover:text-white"
              >
                {copy.closing.secondary}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
