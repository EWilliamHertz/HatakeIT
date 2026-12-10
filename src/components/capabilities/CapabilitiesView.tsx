"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Globe,
  Database,
  GitBranch,
  Sparkles,
  Cpu,
  ArrowRight,
  Activity,
  CheckCircle2,
  Play,
  Maximize2,
} from "lucide-react";
import {
  CORE_CAPABILITIES,
  ARCHITECTURE_TOPOLOGY,
  type ArchitectureFlowNode,
} from "@/data/capabilities";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";
import CapabilitiesTutorial, {
  GLIMMERFALL_LESSONS,
} from "@/components/capabilities/CapabilitiesTutorial";
import { GLIMMERFALL_CARDS } from "@/data/glimmerfall-cards";
import { CAPABILITIES_COPY } from "@/i18n/capabilities";
import type { Locale } from "@/i18n/locales";

// three.js is heavy, so the WebGL core only loads when this page renders it.
const NordicCircuitCore = dynamic(
  () => import("@/components/three/NordicCircuitCore"),
  { ssr: false, loading: () => <div className="h-full w-full" /> }
);

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  firebase: ShieldCheck,
  vercel: Globe,
  "neon-db": Database,
  github: GitBranch,
  antigravity: Sparkles,
  carbon: Cpu,
};

export function CapabilitiesView({ locale }: { locale: Locale }) {
  const copy = CAPABILITIES_COPY[locale];
  const nodeText = (node: ArchitectureFlowNode) => copy.flow[node.id] ?? node;
  const [selectedCapId, setSelectedCapId] = useState<string>(
    CORE_CAPABILITIES[0].id
  );
  const [activeFlowNode, setActiveFlowNode] = useState<ArchitectureFlowNode>(
    ARCHITECTURE_TOPOLOGY[0]
  );
  const [tutorialOpen, setTutorialOpen] = useState(false);

  const selectedCap =
    CORE_CAPABILITIES.find((c) => c.id === selectedCapId) ||
    CORE_CAPABILITIES[0];
  const SelectedIcon = ICONS[selectedCap.id] || Cpu;
  const selectedCopy = copy.capabilities[selectedCap.id] ?? {
    tagline: selectedCap.tagline,
    layer: selectedCap.layer,
    metric: selectedCap.metric,
    description: selectedCap.description,
    deepDive: selectedCap.deepDive,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-3xl space-y-4">
        <SectionEyebrow tag={copy.eyebrowTag} code={copy.eyebrowCode} />
        <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
          {copy.title}
        </h1>
        <p className="text-base leading-relaxed text-slate-300/90 sm:text-lg">
          {copy.leadBefore}{" "}
          <span className="text-white font-medium">{copy.leadStack}</span>{" "}
          {copy.leadAfter}
        </p>
        <button
          type="button"
          onClick={() => setTutorialOpen(true)}
          className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#F2A900]/60 bg-[#F2A900]/15 px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F2C24A] transition-all hover:bg-[#F2A900]/25 hover:text-white"
        >
          <Play className="h-4 w-4" />
          {copy.tutorialCta}
          </button>
        </div>

        {/* Interactive 3D system core — pointer and scroll parallax, SVG fallback */}
        <div className="nordic-card relative h-[240px] w-full overflow-hidden border-cyan-300/25 sm:h-[280px] lg:h-[340px]">
          <div className="absolute inset-0">
            <NordicCircuitCore />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap gap-1.5 bg-gradient-to-t from-[#050B14] via-[#050B14]/80 to-transparent p-3 pt-10">
            {CORE_CAPABILITIES.map((cap) => (
              <span
                key={cap.id}
                className="rounded border border-sky-400/25 bg-[#050B14]/85 px-2 py-0.5 font-mono text-[10px] text-sky-200"
              >
                {cap.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          1. INTERACTIVE 3D CAPABILITY CONSTELLATION + INSPECTOR
         ===================================================================== */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* GlimmerFall introductory course teaser */}
        <div className="nordic-card relative flex flex-col overflow-hidden p-5 sm:p-6 lg:col-span-6">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#F2A900]/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2C24A]">
              <Sparkles className="h-3.5 w-3.5" />
              {copy.courseTag}
            </p>
            <span className="rounded-full border border-[#F2A900]/40 bg-[#F2A900]/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-[#F2C24A]">
              {copy.courseMeta}
            </span>
          </div>

          <div className="relative z-10 mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative mx-auto h-[172px] w-[121px] shrink-0 sm:mx-0">
              <div className="absolute inset-0 -rotate-[9deg] overflow-hidden rounded-xl border border-white/10 opacity-70">
                <Image
                  src={GLIMMERFALL_CARDS[3].art}
                  alt=""
                  fill
                  sizes="130px"
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 rotate-[4deg] overflow-hidden rounded-xl border border-[#F2A900]/55 shadow-[0_0_28px_rgba(242,169,0,0.28)]">
                <Image
                  src={GLIMMERFALL_CARDS[2].art}
                  alt="GlimmerFall hyper rare trading card"
                  fill
                  sizes="130px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="min-w-0 space-y-2">
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                {copy.courseTitle}
              </h2>
              <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                {copy.courseBody}
              </p>
            </div>
          </div>

          <ul className="relative z-10 mt-5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {GLIMMERFALL_LESSONS.map((lesson, i) => (
              <li
                key={lesson.title}
                className="flex items-center gap-2 rounded-lg border border-sky-400/15 bg-[#050B14]/70 px-2.5 py-1.5"
              >
                <span className="font-mono text-[9px] text-[#F2A900]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="truncate text-[11px] text-slate-300">
                  {lesson.title}
                </span>
              </li>
            ))}
          </ul>

          <div className="relative z-10 mt-auto pt-5">
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border border-[#F2A900]/55 bg-gradient-to-r from-[#F2A900]/25 via-[#00BFFF]/10 to-transparent px-3.5 py-3 text-left transition-colors hover:border-[#F2A900] hover:from-[#F2A900]/35"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2A900] text-black">
                  <Play className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-bold text-white">
                    {copy.courseStart}
                  </span>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-400">
                    {copy.courseMetaLine}
                  </span>
                </span>
              </span>
              <Maximize2 className="h-4 w-4 shrink-0 text-[#F2C24A] transition-transform group-hover:scale-110" />
            </button>
          </div>
        </div>

        {/* Selected Capability Deep-Dive Card */}
        <div className="nordic-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 border-cyan-300/40 shadow-ice-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/40 bg-[#050B14] text-cyan-300">
                  <SelectedIcon className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                    {selectedCopy.layer}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {selectedCap.name}
                  </h2>
                </div>
              </div>
              <span className="rounded-full border border-cyan-300/35 bg-sky-500/15 px-3.5 py-1 font-mono text-xs text-cyan-200">
                ⚡ {selectedCopy.metric}
              </span>
            </div>

            <p className="mt-4 font-mono text-xs text-cyan-300">
              {selectedCopy.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {selectedCopy.description}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {selectedCopy.deepDive}
            </p>
          </div>

          <div className="mt-6 space-y-4 border-t border-sky-400/15 pt-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                {copy.protocolsHeading}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedCap.protocols.map((protocol) => (
                  <span
                    key={protocol}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14] px-3 py-1.5 font-mono text-xs text-sky-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                    {protocol}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Pillar Selector Pills */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {CORE_CAPABILITIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCapId(c.id)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-[11px] transition-all ${
                    c.id === selectedCapId
                      ? "border border-cyan-300 bg-sky-500/25 text-white"
                      : "border border-sky-400/15 bg-[#050B14]/70 text-slate-400 hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <RunicCircuitDivider className="my-12" />

      {/* =====================================================================
          2. INTERACTIVE SYSTEM-ARCHITECTURE VISUALIZER (FRAMER MOTION)
         ===================================================================== */}
      <section className="space-y-8">
        <div className="max-w-3xl space-y-3">
          <SectionEyebrow tag={copy.flowTag} code={copy.flowCode} />
          <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
            {copy.flowTitle}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            {copy.flowBody}
          </p>
        </div>

        <div className="nordic-card p-5 sm:p-8 space-y-8">
          {/* Interactive Topology Diagram */}
          <div className="relative grid grid-cols-1 gap-4 md:grid-cols-5">
            {ARCHITECTURE_TOPOLOGY.map((node, index) => {
              const isSelected = activeFlowNode.id === node.id;
              const isConnectedTarget = activeFlowNode.connections.includes(
                node.id
              );

              return (
                <div key={node.id} className="relative flex flex-col">
                  <motion.button
                    type="button"
                    onClick={() => setActiveFlowNode(node)}
                    whileTap={{ scale: 0.98 }}
                    className={`relative flex h-full min-h-[155px] flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-cyan-300 bg-gradient-to-b from-sky-500/25 to-[#050B14] shadow-ice-md"
                        : isConnectedTarget
                        ? "border-sky-400/50 bg-[#0D213A]/80"
                        : "border-sky-400/15 bg-[#050B14]/80 hover:border-sky-400/35"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                          0{index + 1} • {node.tier}
                        </span>
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isSelected
                              ? "bg-cyan-300 animate-ping"
                              : isConnectedTarget
                              ? "bg-sky-400"
                              : "bg-slate-600"
                          }`}
                        />
                      </div>
                      <h3 className="mt-2.5 font-display text-base font-bold text-white">
                        {nodeText(node).title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {nodeText(node).subtitle}
                      </p>
                    </div>

                    <div className="mt-4 space-y-1.5 border-t border-sky-400/15 pt-2.5">
                      <p className="font-mono text-[10px] text-sky-200">
                        {node.tech}
                      </p>
                      <p className="font-mono text-[10px] text-emerald-300">
                        {nodeText(node).latencyBadge}
                      </p>
                    </div>
                  </motion.button>

                  {/* Animated Connector Pulse between tiers on Desktop */}
                  {index < ARCHITECTURE_TOPOLOGY.length - 1 ? (
                    <div
                      className="hidden md:flex items-center justify-center py-2"
                      aria-hidden="true"
                    >
                      <motion.div
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          delay: index * 0.25,
                        }}
                        className="mt-2 h-1 w-full rounded-full bg-gradient-to-r from-sky-500/20 via-cyan-300/70 to-sky-500/20"
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Active Tier Live Telemetry Readout */}
          <motion.div
            key={activeFlowNode.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-cyan-300/35 bg-[#050B14]/90 p-5 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
                  <Activity className="h-4 w-4" />
                  <span>
                    {copy.activeNode} {activeFlowNode.tech}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  {nodeText(activeFlowNode).title}
                </h3>
              </div>
              <span className="self-start rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs text-emerald-300 sm:self-auto">
                {copy.slaTarget} {nodeText(activeFlowNode).latencyBadge}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {nodeText(activeFlowNode).summary}
            </p>

            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
              <div className="font-mono text-xs text-slate-400">
                {copy.downstream}{" "}
                {activeFlowNode.connections.length > 0 ? (
                  <span className="text-cyan-300">
                    {activeFlowNode.connections
                      .map((cid) => {
                        const target = ARCHITECTURE_TOPOLOGY.find(
                          (n) => n.id === cid
                        );
                        return target ? nodeText(target).title : null;
                      })
                      .filter(Boolean)
                      .join("  →  ")}
                  </span>
                ) : (
                  <span className="text-emerald-300">
                    {copy.terminalCommit}
                  </span>
                )}
              </div>

              <Link
                href="/inquire"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-sky-500/35"
              >
                <span>{copy.deployCta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <CapabilitiesTutorial
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
      />
    </div>
  );
}
