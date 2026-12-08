"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Box,
  ShieldCheck,
  Globe,
  Database,
  GitBranch,
  Sparkles,
  Cpu,
  ArrowRight,
  Activity,
  CheckCircle2,
} from "lucide-react";
import {
  CORE_CAPABILITIES,
  ARCHITECTURE_TOPOLOGY,
  type ArchitectureFlowNode,
} from "@/data/capabilities";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";

const CapabilityNodes3D = dynamic(
  () => import("@/components/three/CapabilityNodes3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center font-mono text-xs text-sky-300">
        Initializing 3D Constellation...
      </div>
    ),
  }
);

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "3d-animations": Box,
  firebase: ShieldCheck,
  vercel: Globe,
  "neon-db": Database,
  github: GitBranch,
  antigravity: Sparkles,
  carbon: Cpu,
};

export default function CapabilitiesPage() {
  const [selectedCapId, setSelectedCapId] = useState<string>(
    CORE_CAPABILITIES[0].id
  );
  const [activeFlowNode, setActiveFlowNode] = useState<ArchitectureFlowNode>(
    ARCHITECTURE_TOPOLOGY[0]
  );

  const selectedCap =
    CORE_CAPABILITIES.find((c) => c.id === selectedCapId) ||
    CORE_CAPABILITIES[0];
  const SelectedIcon = ICONS[selectedCap.id] || Cpu;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <SectionEyebrow
          tag="Infrastructure & Flagship Stack"
          code="RESILIENT NORDIC SYSTEMS"
        />
        <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
          Seven Synchronized Pillars. One Cohesive Engineering Fabric.
        </h1>
        <p className="text-base leading-relaxed text-slate-300/90 sm:text-lg">
          How The Hatake IT Engineering Team fuses{" "}
          <span className="text-white font-medium">
            3D Animations, Firebase, Vercel, Neon DB, GitHub, Antigravity, and
            Carbon
          </span>{" "}
          into fault-tolerant, edge-native systems.
        </p>
      </div>

      {/* =====================================================================
          1. INTERACTIVE 3D CAPABILITY CONSTELLATION + INSPECTOR
         ===================================================================== */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3D Orbital Constellation */}
        <div className="nordic-card relative h-[340px] sm:h-[420px] lg:col-span-6 overflow-hidden">
          <div className="absolute top-3.5 left-4 z-10 rounded-full border border-sky-400/25 bg-[#050B14]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300 backdrop-blur-md">
            Tap any 3D Node to Inspect Pillar
          </div>
          <CapabilityNodes3D
            selectedId={selectedCapId}
            onSelect={setSelectedCapId}
          />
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
                    {selectedCap.layer}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {selectedCap.name}
                  </h2>
                </div>
              </div>
              <span className="rounded-full border border-cyan-300/35 bg-sky-500/15 px-3.5 py-1 font-mono text-xs text-cyan-200">
                ⚡ {selectedCap.metric}
              </span>
            </div>

            <p className="mt-4 font-mono text-xs text-cyan-300">
              {selectedCap.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {selectedCap.description}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {selectedCap.deepDive}
            </p>
          </div>

          <div className="mt-6 space-y-4 border-t border-sky-400/15 pt-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Protocols &amp; Tooling Standards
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
          <SectionEyebrow
            tag="Interactive System-Architecture Visualizer"
            code="END-TO-END DATA FLOW"
          />
          <h2 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
            How Client Apps, Edge Compute, Autonomous Agents &amp; Databases
            Connect
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Select any architectural tier below to trace live request routing,
            authentication verification, parallel agent execution, and database
            persistence.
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
                        {node.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {node.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 space-y-1.5 border-t border-sky-400/15 pt-2.5">
                      <p className="font-mono text-[10px] text-sky-200">
                        {node.tech}
                      </p>
                      <p className="font-mono text-[10px] text-emerald-300">
                        {node.latencyBadge}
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
                  <span>ACTIVE ARCHITECTURE NODE // {activeFlowNode.tech}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  {activeFlowNode.title}
                </h3>
              </div>
              <span className="self-start rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs text-emerald-300 sm:self-auto">
                SLA Target: {activeFlowNode.latencyBadge}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeFlowNode.summary}
            </p>

            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
              <div className="font-mono text-xs text-slate-400">
                Downstream Links:{" "}
                {activeFlowNode.connections.length > 0 ? (
                  <span className="text-cyan-300">
                    {activeFlowNode.connections
                      .map(
                        (cid) =>
                          ARCHITECTURE_TOPOLOGY.find((n) => n.id === cid)?.title
                      )
                      .filter(Boolean)
                      .join("  →  ")}
                  </span>
                ) : (
                  <span className="text-emerald-300">
                    Immutable ACID &amp; Vector Storage Commit
                  </span>
                )}
              </div>

              <Link
                href="/inquire"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-sky-500/35"
              >
                <span>Deploy On This Stack</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
