"use client";

import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FACTION_STYLES } from "@/data/glimmerfall-cards";
import type { TutorialCard } from "@/data/tutorial-cards";

type FaceSize = "xs" | "sm" | "md" | "lg";

export function TutorialCardFace({
  card,
  size = "sm",
  selected = false,
  spent = false,
  className,
}: {
  card: TutorialCard;
  size?: FaceSize;
  selected?: boolean;
  spent?: boolean;
  className?: string;
}) {
  const large = size === "lg";

  return (
    <div
      className={cn(
        "relative aspect-[745/1040] w-full overflow-hidden rounded-[10px] bg-[#050B14] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)]",
        selected && "ring-2 ring-[#F2A900] ring-offset-2 ring-offset-[#050B14]",
        className
      )}
    >
      {/* The printed face already carries the cost, name, rules and stats. */}
      <Image
        src={card.art}
        alt={`${card.name} — ${card.faction} ${card.type} card from The Awakening`}
        fill
        draggable={false}
        sizes={large ? "(max-width: 640px) 80vw, 400px" : "160px"}
        className="object-cover"
      />

      {spent ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/55">
          <span className="rounded-full border border-white/30 bg-black/80 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white">
            Spent
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function TutorialCardModal({
  card,
  counter,
  onClose,
  onPrev,
  onNext,
  actions,
  footerNote,
}: {
  card: TutorialCard;
  counter: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  actions?: React.ReactNode;
  footerNote?: string;
}) {
  const dragX = useRef<number | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onNext();
      if (event.key === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, onNext, onPrev]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${card.name} card detail`}
      className="fixed inset-0 z-[130] flex flex-col overflow-y-auto bg-[#03070E]/95 backdrop-blur-xl"
      onClick={onClose}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2C24A]">
          GlimmerFall TCG · Training deck
          <span className="ml-2 text-slate-400">{counter}</span>
        </p>
        <button
          type="button"
          autoFocus
          aria-label="Close card detail"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#050B14] text-slate-200 transition-colors hover:border-[#F2A900]/60 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center gap-2 px-2 py-3 sm:gap-6 sm:px-8"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => {
          dragX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (dragX.current === null) return;
          const delta = event.clientX - dragX.current;
          dragX.current = null;
          if (Math.abs(delta) > 45) {
            if (delta < 0) onNext();
            else onPrev();
          }
        }}
        onPointerCancel={() => {
          dragX.current = null;
        }}
      >
        <button
          type="button"
          aria-label="Previous card"
          onClick={onPrev}
          className="absolute left-1 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white sm:left-4 sm:h-10 sm:w-10"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div
          className="shrink-0"
          style={{
            width: "min(74vw, max(210px, calc((100dvh - 330px) * 0.717)), 400px)",
          }}
        >
          <TutorialCardFace card={card} size="lg" />
        </div>

        <button
          type="button"
          aria-label="Next card"
          onClick={onNext}
          className="absolute right-1 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white sm:right-4 sm:h-10 sm:w-10"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div
        className="mx-auto w-full max-w-2xl shrink-0 px-4 pb-5 pt-1"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#F2C24A]">
              {card.number}
            </p>
            <h3 className="truncate font-display text-lg font-bold text-white">
              {card.name}
            </h3>
            <p className="truncate text-[11px] italic text-[#F2C24A]/70">
              {card.subtitle}
            </p>
          </div>
          <span
            className={cn(
              "rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-wider",
              FACTION_STYLES[card.faction].chip
            )}
          >
            {card.faction} · {card.type}
            {typeof card.power === "number"
              ? ` · ${card.power}/${card.toughness}`
              : ""}
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
          {card.note}
        </p>

        {footerNote ? (
          <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-cyan-200/80">
            {footerNote}
          </p>
        ) : null}

        {actions ? <div className="mt-3 flex flex-wrap gap-2">{actions}</div> : null}

        <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
          Swipe or arrow keys to browse the tutorial deck · Esc to close
        </p>
      </div>
    </div>,
    document.body
  );
}
