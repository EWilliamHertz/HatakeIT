"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  ChevronDown,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  Zap,
} from "lucide-react";
import { AI_SOLUTIONS_DATA } from "@/data/ai-solutions";
import { RunicCircuitDivider, SectionEyebrow } from "@/components/ui/RunicDecor";

export default function AISolutionsPage() {
  const [expandedId, setExpandedId] = useState<string>(AI_SOLUTIONS_DATA[0].id);

  const toggleCard = (id: string) => {
    setExpandedId((prev) => (prev === id ? "" : id));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <SectionEyebrow
          tag="AI Technology Specialization"
          code="ANTIGRAVITY + CARBON"
        />
        <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
          AI systems built to run in production — not in a demo.
        </h1>
        <p className="text-base leading-relaxed text-slate-300/90 sm:text-lg">
          Every engagement starts with a written scope and a number we agree to
          measure. The build pairs{" "}
          <span className="font-mono text-cyan-300">Gemini</span> reasoning and{" "}
          <span className="font-mono text-cyan-300">Antigravity</span>{" "}
          orchestration with strict TypeScript contracts,{" "}
          <span className="font-mono text-cyan-300">Neon DB pgvector</span>{" "}
          retrieval and <span className="font-mono text-cyan-300">Firebase</span>{" "}
          access control — then it is handed over with the source and the runbook.
        </p>
      </div>

      <RunicCircuitDivider className="my-8" />

      {/* Interactive Expandable Architecture Cards */}
      <div className="space-y-5">
        {AI_SOLUTIONS_DATA.map((solution) => {
          const isOpen = expandedId === solution.id;
          return (
            <motion.section
              key={solution.id}
              layout
              className={`nordic-card overflow-hidden transition-colors ${
                isOpen
                  ? "border-cyan-300/55 bg-[#0B192C]/90 shadow-ice-md"
                  : "hover:border-sky-400/35"
              }`}
            >
              {/* Card Trigger Header */}
              <button
                type="button"
                onClick={() => toggleCard(solution.id)}
                aria-expanded={isOpen}
                className="flex w-full flex-col gap-4 p-5 text-left sm:flex-row sm:items-center sm:justify-between sm:p-7"
              >
                <div className="space-y-2.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg border border-cyan-300/40 bg-[#050B14] px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                      {solution.number}
                    </span>
                    <span className="rounded-full border border-sky-400/20 bg-[#050B14]/80 px-3 py-1 font-mono text-[11px] text-sky-200">
                      ⚡ {solution.latencyMetric}
                    </span>
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
                      {solution.roiMetric}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {solution.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-300/90">
                    {solution.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {solution.stackBadges.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-md border border-sky-400/20 bg-[#050B14]/75 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-sky-400/10 pt-3 sm:border-t-0 sm:pt-0">
                  <span className="font-mono text-xs text-cyan-300 sm:hidden">
                    {isOpen ? "Hide Architecture" : "Inspect Architecture"}
                  </span>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all ${
                      isOpen
                        ? "rotate-180 border-cyan-300 bg-sky-500/25 text-white"
                        : "border-sky-400/25 bg-[#050B14]/80 text-sky-300"
                    }`}
                  >
                    <ChevronDown className="h-5 w-5" />
                  </div>
                </div>
              </button>

              {/* Expandable Technical Architecture Blueprint */}
              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-sky-400/20 bg-[#050B14]/65 p-5 sm:p-7 space-y-7">
                      {/* 4-Stage Pipeline Flow */}
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <Layers className="h-4 w-4 text-cyan-300" />
                          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                            4-Stage System Pipeline Architecture
                          </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                          {solution.architectureStages.map((st, idx) => (
                            <div
                              key={st.stage}
                              className="relative rounded-xl border border-sky-400/20 bg-[#0B192C]/75 p-4"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                                  {st.stage}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500">
                                  0{idx + 1}/04
                                </span>
                              </div>
                              <p className="mt-2 font-display text-sm font-bold text-white">
                                {st.component}
                              </p>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-300/85">
                                {st.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Deliverables + Ideal Use Cases */}
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="rounded-xl border border-sky-400/15 bg-[#0B192C]/55 p-5">
                          <h4 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-300">
                            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                            Engineering Deliverables
                          </h4>
                          <ul className="mt-3 space-y-2.5">
                            {solution.deliverablesList.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm"
                              >
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex flex-col justify-between rounded-xl border border-sky-400/15 bg-[#0B192C]/55 p-5">
                          <div>
                            <h4 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-300">
                              <Zap className="h-3.5 w-3.5 text-cyan-300" />
                              High-Impact Production Use Cases
                            </h4>
                            <ul className="mt-3 space-y-2.5">
                              {solution.idealUseCases.map((uc) => (
                                <li
                                  key={uc}
                                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                                  <span>{uc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-5 pt-4 border-t border-sky-400/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span className="font-mono text-[11px] text-slate-400">
                              Engineered by Hatake IT
                            </span>
                            <Link
                              href="/inquire"
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-cyan-300/60 bg-sky-500/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-all hover:bg-sky-500/35"
                            >
                              <Cpu className="h-3.5 w-3.5 text-cyan-300" />
                              <span>Commission This Architecture</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.section>
          );
        })}
      </div>
    </div>
  );
}
