"use client";

import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, GraduationCap, Sparkles, X } from "lucide-react";
import GlimmerfallTutorialBoard from "@/components/capabilities/GlimmerfallTutorialBoard";

/** Shared with the course teaser on /capabilities. */
export const GLIMMERFALL_LESSONS: { title: string; text: string }[] = [
  {
    title: "Drawing cards",
    text: "Every turn you may draw 1 card. The tutorial starts by putting a real opening hand in front of you.",
  },
  {
    title: "Every card is a Glimmer Node",
    text: "Any card can be charged for 1 permanent Energy, once per turn, and sits face-down in your Resonance row — including the expensive finisher you cannot cast yet.",
  },
  {
    title: "Deploying entities",
    text: "Spend Energy to summon an entity from your hand onto the battlefield.",
  },
  {
    title: "No summoning sickness",
    text: "Entities enter ready. Tap yours, then tap the enemy Nexus to strike on the same turn.",
  },
  {
    title: "Passing priority",
    text: "Spent entities stay exhausted until your next turn, so you end the turn and hand priority back.",
  },
  {
    title: "Breaking through Guard",
    text: "Guard blocks direct Nexus attacks. Draw, charge your second node, cast removal, then finish the Nexus.",
  },
];

export default function CapabilitiesTutorial({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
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

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex justify-center overflow-y-auto bg-[#03070E]/90 backdrop-blur-md lg:px-6 lg:py-8"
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
        className="relative min-h-[100dvh] w-full rounded-none border-0 bg-[#071324] shadow-[0_0_80px_-20px_rgba(56,189,248,0.35)] outline-none lg:min-h-0 lg:max-h-[calc(100dvh-4rem)] lg:w-[min(1120px,97vw)] lg:overflow-y-auto lg:rounded-3xl lg:border lg:border-[#F2A900]/35"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-sky-400/15 px-5 py-5 sm:px-7">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F2A900]">
              <Sparkles className="h-3.5 w-3.5" />
              GlimmerFall TCG // Playable introductory course
            </p>
            <h2
              id="capabilities-tutorial-title"
              className="mt-2 font-display text-2xl font-bold metallic-heading sm:text-3xl"
            >
              Learn how to play GlimmerFall.
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Six coached lessons running live on this page: draw, charge a
              Glimmer Node (one per turn, tracked in your Resonance row), deploy
              an entity, strike the Nexus, pass priority, then break through
              Guard with a Rite. Tap the highlighted control — the
              simulator advances with you.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14] text-slate-300 transition-colors hover:border-[#F2A900]/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <GlimmerfallTutorialBoard />

          {/* Footer controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/15 pt-4">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              <GraduationCap className="h-3.5 w-3.5 text-[#F2C24A]" />
              Lesson {Math.min(6, GLIMMERFALL_LESSONS.length)} of {GLIMMERFALL_LESSONS.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-full px-3 font-mono text-[10px] uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
              >
                Skip tutorial
              </button>
              <Link
                href="/inquire"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-sky-500/35"
              >
                Start a project
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
