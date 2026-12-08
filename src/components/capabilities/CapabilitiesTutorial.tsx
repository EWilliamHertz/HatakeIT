"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MousePointerClick,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import GlimmerfallCardRail from "@/components/ui/GlimmerfallCardRail";
import {
  ARCHITECTURE_TOPOLOGY,
  CORE_CAPABILITIES,
  type ArchitectureFlowNode,
} from "@/data/capabilities";
import { cn } from "@/lib/utils";

type TutorialTarget = "intro" | "deck" | "pillars" | "architecture" | "complete";

const LESSON_TARGETS: TutorialTarget[] = [
  "intro",
  "deck",
  "pillars",
  "architecture",
  "deck",
  "complete",
];

/** Shared with the course teaser on /capabilities. */
export const GLIMMERFALL_LESSONS: { title: string; text: string }[] = [
  {
    title: "Anything interactive",
    text: "Two minutes, six lessons. Everything Hatake IT ships is something you can touch — this tutorial, the card deck, the seven pillars, and the systems behind them.",
  },
  {
    title: "Drawing cards",
    text: "Eight hyper-rare, gold-framed GlimmerFall cards — the full AWK-H 1st Edition run. Drag, swipe, click the arrows or use the keyboard to draw through the deck.",
  },
  {
    title: "Deploying pillars",
    text: "Tap a pillar. Each one owns a layer of the stack, and the cards in the deck are drawn from the same data the pillars describe.",
  },
  {
    title: "Running the flow",
    text: "Pick a tier: client, edge, identity, agents, database. Every node is a real part of the architecture we deploy on, not a diagram we drew for the pitch.",
  },
  {
    title: "Inspecting a card",
    text: "Tap any card to open the full-size gallery: swipe, drag, tap the arrows or use the keyboard to move, then tap outside, press Esc or the X to close it.",
  },
  {
    title: "Training complete",
    text: "That is the whole tour. If you can describe the interaction — a TCG deck, a 3D configurator, a live dashboard — we can engineer it.",
  },
];

const TOTAL = GLIMMERFALL_LESSONS.length;

const STEPS = GLIMMERFALL_LESSONS.map((lesson, index) => ({
  target: LESSON_TARGETS[index],
  stepLabel: `Lesson ${index + 1} of ${TOTAL} · ${lesson.title}`,
  text: lesson.text,
}));

export default function CapabilitiesTutorial({
  open,
  onClose,
  onSelectPillar,
}: {
  open: boolean;
  onClose: () => void;
  onSelectPillar: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [pillarId, setPillarId] = useState(CORE_CAPABILITIES[0].id);
  const [flowNode, setFlowNode] = useState<ArchitectureFlowNode>(
    ARCHITECTURE_TOPOLOGY[0]
  );
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setPillarId(CORE_CAPABILITIES[0].id);
    setFlowNode(ARCHITECTURE_TOPOLOGY[0]);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const current = STEPS[step];
  const pillar =
    CORE_CAPABILITIES.find((item) => item.id === pillarId) ??
    CORE_CAPABILITIES[0];

  const spotlight = (target: TutorialTarget) =>
    current.target === target
      ? "ring-2 ring-[#F2A900] shadow-[0_0_30px_rgba(242,169,0,0.35)]"
      : "ring-1 ring-sky-400/15";

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-center overflow-y-auto bg-[#03070E]/90 backdrop-blur-md lg:px-6 lg:py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="capabilities-tutorial-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative min-h-[100dvh] w-full rounded-none border-0 bg-[#071324] shadow-[0_0_80px_-20px_rgba(56,189,248,0.35)] outline-none lg:min-h-0 lg:w-[min(1180px,96vw)] lg:rounded-3xl lg:border lg:border-[#F2A900]/35"
      >
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-sky-400/15 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-7">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F2A900]">
              <Sparkles className="h-3.5 w-3.5" />
              Hatake IT // Interactive Tutorial
            </p>
            <h2
              id="capabilities-tutorial-title"
              className="mt-2 font-display text-2xl font-bold metallic-heading sm:text-3xl"
            >
              We make anything interactive.
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              A two-minute, six-lesson walkthrough of how the pieces fit
              together. Interact with the deck, the pillars and the flow — the
              tutorial advances with you.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <p className="text-right font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Lesson {step + 1} / {TOTAL}
              </p>
              <div className="mt-1.5 h-1 w-32 overflow-hidden rounded-full bg-slate-700/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F2A900] to-[#22D3EE] transition-all duration-500"
                  style={{ width: `${((step + 1) / TOTAL) * 100}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close tutorial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14] text-slate-300 transition-colors hover:border-[#F2A900]/60 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
          {/* Coach banner — GlimmerFall tutorial styling */}
          <div className="rounded-2xl border border-[#F2A900]/50 bg-gradient-to-r from-[#F2A900]/20 via-[#00BFFF]/15 to-black/70 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#F2A900]">
              {current.stepLabel}
            </p>
            <p className="mt-1 text-xs font-semibold text-white sm:text-sm">
              {current.text}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Deck */}
            <div
              className={cn(
                "rounded-3xl border border-sky-400/15 bg-[#050B14]/60 p-4 transition-shadow lg:col-span-7",
                spotlight("deck")
              )}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  GlimmerFall TCG // Hyper rare deck
                </p>
                <span className="rounded-full border border-[#F2A900]/40 bg-[#F2A900]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#F2C24A]">
                  Interactive
                </span>
              </div>
              <GlimmerfallCardRail
                variant="stage"
                onInteract={() =>
                  setStep((value) =>
                    value === 1 ? 2 : value === 4 ? 5 : value
                  )
                }
              />
            </div>

            {/* Pillars + architecture */}
            <div className="space-y-5 lg:col-span-5">
              <div
                className={cn(
                  "rounded-3xl border border-sky-400/15 bg-[#050B14]/60 p-4 transition-shadow",
                  spotlight("pillars")
                )}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  Seven synchronized pillars
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {CORE_CAPABILITIES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPillarId(item.id);
                        onSelectPillar(item.id);
                        setStep((value) => (value === 2 ? 3 : value));
                      }}
                      aria-pressed={pillarId === item.id}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 font-mono text-[10px] transition-all",
                        pillarId === item.id
                          ? "border-cyan-300 bg-sky-500/25 text-white"
                          : "border-sky-400/20 bg-[#050B14]/80 text-slate-300 hover:border-cyan-300/50 hover:text-white"
                      )}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    {pillar.layer}
                  </span>
                  <br />
                  {pillar.tagline}
                </p>
              </div>

              <div
                className={cn(
                  "rounded-3xl border border-sky-400/15 bg-[#050B14]/60 p-4 transition-shadow",
                  spotlight("architecture")
                )}
              >
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  <MousePointerClick className="h-3 w-3" />
                  End-to-end request flow
                </p>
                <div className="mt-2.5 space-y-1.5">
                  {ARCHITECTURE_TOPOLOGY.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        setFlowNode(node);
                        setStep((value) => (value === 3 ? 4 : value));
                      }}
                      aria-pressed={flowNode.id === node.id}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all",
                        flowNode.id === node.id
                          ? "border-[#F2A900]/60 bg-[#F2A900]/10"
                          : "border-sky-400/15 bg-[#050B14]/80 hover:border-sky-400/35"
                      )}
                    >
                      <span className="text-[11px] font-semibold text-white">
                        {node.title}
                      </span>
                      <span className="shrink-0 font-mono text-[9px] uppercase tracking-wider text-slate-400">
                        {node.tier}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
                  {flowNode.summary}
                </p>
              </div>
            </div>
          </div>

          {/* Footer controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/15 pt-4">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-[#050B14] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300 transition-colors hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Restart
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
              >
                Skip tutorial
              </button>
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((value) => value - 1)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-slate-200 hover:border-sky-400/50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Back
                </button>
              ) : null}
              {step < TOTAL - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((value) => value + 1)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#F2A900]/60 bg-[#F2A900] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#F2C24A]"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Link
                  href="/inquire"
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-sky-500/35"
                >
                  Start a project
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
