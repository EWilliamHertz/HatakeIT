"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Sparkles, X } from "lucide-react";
import { FACTION_STYLES, GLIMMERFALL_CARDS } from "@/data/glimmerfall-cards";
import { cn } from "@/lib/utils";

type RailVariant = "hero" | "stage";

const CARD_WIDTH: Record<RailVariant, string> = {
  hero: "w-[124px] sm:w-[156px]",
  stage: "w-[172px] sm:w-[200px] lg:w-[222px]",
};

const STAGE_HEIGHT: Record<RailVariant, string> = {
  hero: "h-[182px] sm:h-[236px]",
  stage: "h-[258px] sm:h-[296px] lg:h-[328px]",
};

const CARD_COUNT = GLIMMERFALL_CARDS.length;

export default function GlimmerfallCardRail({
  variant = "hero",
  onInteract,
  className,
}: {
  variant?: RailVariant;
  onInteract?: () => void;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const dragStartX = useRef<number | null>(null);
  const galleryDragX = useRef<number | null>(null);

  const isStage = variant === "stage";

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % CARD_COUNT),
      5200
    );
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const select = useCallback(
    (next: number) => {
      setIndex(((next % CARD_COUNT) + CARD_COUNT) % CARD_COUNT);
      onInteract?.();
    },
    [onInteract]
  );

  const step = useCallback(
    (direction: number) => {
      setIndex((current) => (current + direction + CARD_COUNT) % CARD_COUNT);
      onInteract?.();
    },
    [onInteract]
  );

  const openGallery = useCallback(
    (target: number) => {
      setGalleryIndex(target);
      onInteract?.();
    },
    [onInteract]
  );

  const moveGallery = useCallback((direction: number) => {
    setGalleryIndex((current) =>
      current === null
        ? null
        : (current + direction + CARD_COUNT) % CARD_COUNT
    );
  }, []);

  useEffect(() => {
    if (galleryIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGalleryIndex(null);
      if (event.key === "ArrowRight") moveGallery(1);
      if (event.key === "ArrowLeft") moveGallery(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [galleryIndex, moveGallery]);

  const visible = useMemo(() => {
    const half = CARD_COUNT / 2;
    return GLIMMERFALL_CARDS.map((card, i) => {
      const raw = (i - index + CARD_COUNT) % CARD_COUNT;
      const offset = raw > half ? raw - CARD_COUNT : raw;
      return { card, i, offset };
    })
      .filter((entry) => Math.abs(entry.offset) <= 2)
      .sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset));
  }, [index]);

  const active = GLIMMERFALL_CARDS[index];
  const faction = FACTION_STYLES[active.faction];
  const galleryCard =
    galleryIndex === null ? null : GLIMMERFALL_CARDS[galleryIndex];
  const galleryFaction = galleryCard
    ? FACTION_STYLES[galleryCard.faction]
    : null;

  return (
    <>
      <div
        className={cn("flex h-full w-full flex-col", className)}
        role="group"
        aria-roledescription="carousel"
        aria-label="GlimmerFall trading card deck"
        tabIndex={0}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
        }}
      >
        {/* 3D coverflow stage */}
        <div
          className={cn(
            "relative w-full select-none [perspective:1400px]",
            isStage
              ? cn("shrink-0", STAGE_HEIGHT[variant])
              : "min-h-[182px] flex-1 sm:min-h-[236px]"
          )}
          onPointerDown={(event) => {
            dragStartX.current = event.clientX;
          }}
          onPointerUp={(event) => {
            if (dragStartX.current === null) return;
            const delta = event.clientX - dragStartX.current;
            dragStartX.current = null;
            if (Math.abs(delta) > 36) step(delta < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            dragStartX.current = null;
          }}
        >
          {visible.map(({ card, i, offset }) => {
            const depth = Math.abs(offset);
            const isActive = offset === 0;
            const styles = FACTION_STYLES[card.faction];

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => openGallery(i)}
                aria-label={`${card.name}, ${card.faction} ${card.type}. Open full-size card`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "absolute left-1/2 top-1/2 aspect-[745/1039] cursor-zoom-in overflow-hidden rounded-[12px] border bg-black transition-[transform,opacity,box-shadow] duration-500 ease-out motion-reduce:transition-none",
                  CARD_WIDTH[variant],
                  isActive
                    ? cn(
                        "border-[#F2A900]/60 ring-1 ring-[#F2A900]/40",
                        styles.glow
                      )
                    : "border-white/10 hover:border-white/25"
                )}
                style={{
                  transform: `translate(-50%, -50%) translateX(${offset * 50}%) translateZ(${-depth * 110}px) rotateY(${-offset * 26}deg) scale(${1 - depth * 0.12})`,
                  opacity: depth === 0 ? 1 : depth === 1 ? 0.82 : 0.38,
                  zIndex: 30 - depth * 10,
                  transitionDelay: `${depth * 20}ms`,
                  pointerEvents: depth > 2 ? "none" : "auto",
                }}
              >
                <Image
                  src={card.art}
                  alt={`${card.name} — ${card.faction} ${card.type} trading card`}
                  fill
                  sizes={
                    isStage
                      ? "(max-width: 640px) 60vw, 240px"
                      : "(max-width: 640px) 45vw, 180px"
                  }
                  className="object-cover"
                  priority={i === 0}
                />
                {isActive ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          "linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.26) 50%, rgba(242,169,0,0.18) 58%, transparent 70%)",
                      }}
                      className="pointer-events-none absolute inset-0 animate-shimmer bg-[length:220%_100%] motion-reduce:animate-none"
                    />
                    <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-md border border-[#F2A900]/50 bg-[#050B14]/85 text-[#F2C24A]">
                      <Expand className="h-3 w-3" />
                    </span>
                  </>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous card"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-1 items-center justify-center gap-1.5">
            {isStage ? (
              GLIMMERFALL_CARDS.map((card, i) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={`Show ${card.name}`}
                  aria-current={i === index ? "true" : undefined}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === index
                      ? "w-5 bg-cyan-300"
                      : "w-1.5 bg-slate-600 hover:bg-slate-400"
                  )}
                />
              ))
            ) : (
              <span className="font-mono text-[10px] tracking-widest text-slate-400">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(CARD_COUNT).padStart(2, "0")}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next card"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Active card readout */}
        <div
          className={cn(
            "mt-2 rounded-xl border border-sky-400/15 bg-[#050B14]/85 px-3 py-2.5",
            isStage && "px-4 py-3"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
                {active.number} ·{" "}
                <span className="text-[#F2C24A]">{active.rarity}</span>
              </p>
              <h4
                className={cn(
                  "truncate font-display font-bold text-white",
                  isStage ? "text-base" : "text-sm"
                )}
              >
                {active.name}
              </h4>
              <p className="truncate text-[10px] italic text-[#F2C24A]/70">
                {active.subtitle}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider",
                    faction.chip
                  )}
                >
                  {active.faction}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                  {active.type}
                  {active.keywords.length > 0
                    ? ` · ${active.keywords.join(" · ")}`
                    : ""}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-md border font-display text-sm font-bold",
                  faction.chip
                )}
                aria-label={`Cost ${active.cost}`}
              >
                {active.cost}
              </span>
              {typeof active.power === "number" ? (
                <span className="font-mono text-[10px] text-slate-300">
                  {active.power}/{active.toughness}
                </span>
              ) : null}
            </div>
          </div>

          <p
            className={cn(
              "mt-2 leading-relaxed text-slate-300",
              isStage
                ? "text-xs sm:text-sm line-clamp-3"
                : "text-[10px] line-clamp-2"
            )}
          >
            {active.text}
          </p>
        </div>

        <p className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
          <Sparkles className="h-3 w-3 shrink-0 text-[#F2A900]" />
          <span>Drag · click · arrow keys</span>
          <span className="text-[#F2C24A]/70">· Hyper rare · 1st ed. gold</span>
        </p>
      </div>

      {/* Fullscreen gallery — portalled to <body> so no card container clips it */}
      {galleryCard && galleryFaction && galleryIndex !== null
        ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${galleryCard.name} full-size card`}
          className="fixed inset-0 z-[120] flex flex-col overflow-y-auto bg-[#03070E]/95 backdrop-blur-xl"
          onClick={() => setGalleryIndex(null)}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2C24A]">
              GlimmerFall TCG · Hyper rare
              <span className="ml-2 text-slate-400">
                {String(galleryIndex + 1).padStart(2, "0")} /{" "}
                {String(CARD_COUNT).padStart(2, "0")}
              </span>
            </p>
            <button
              type="button"
              autoFocus
              aria-label="Close gallery"
              onClick={(event) => {
                event.stopPropagation();
                setGalleryIndex(null);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#050B14] text-slate-200 transition-colors hover:border-[#F2A900]/60 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-11 py-2 sm:px-16"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => {
              galleryDragX.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (galleryDragX.current === null) return;
              const delta = event.clientX - galleryDragX.current;
              galleryDragX.current = null;
              if (Math.abs(delta) > 45) moveGallery(delta < 0 ? 1 : -1);
            }}
            onPointerCancel={() => {
              galleryDragX.current = null;
            }}
          >
            <button
              type="button"
              aria-label="Previous card"
              onClick={(event) => {
                event.stopPropagation();
                moveGallery(-1);
              }}
              className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              className="relative aspect-[745/1039] touch-pan-y"
              style={{
                width:
                  "min(92vw, max(240px, calc((100dvh - 250px) * 0.717)), 640px)",
              }}
            >
              <Image
                key={galleryCard.id}
                src={galleryCard.art}
                alt={`${galleryCard.name} — ${galleryCard.faction} ${galleryCard.type} trading card`}
                fill
                sizes="90vw"
                className="rounded-lg object-contain drop-shadow-[0_0_40px_rgba(242,169,0,0.25)]"
                priority
              />
            </div>

            <button
              type="button"
              aria-label="Next card"
              onClick={(event) => {
                event.stopPropagation();
                moveGallery(1);
              }}
              className="absolute right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/85 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div
            className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-5 pt-2"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#F2C24A]">
                  {galleryCard.number} · {galleryCard.rarity}
                </p>
                <h3 className="truncate font-display text-lg font-bold text-white">
                  {galleryCard.name}
                </h3>
                <p className="truncate text-[11px] italic text-[#F2C24A]/70">
                  {galleryCard.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-wider",
                    galleryFaction.chip
                  )}
                >
                  {galleryCard.faction} · {galleryCard.type}
                </span>
                <span className="rounded border border-[#F2A900]/50 bg-[#F2A900]/10 px-2 py-1 font-mono text-[10px] text-[#F2C24A]">
                  {galleryCard.cost}
                  {typeof galleryCard.power === "number"
                    ? ` · ${galleryCard.power}/${galleryCard.toughness}`
                    : ""}
                </span>
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {galleryCard.text}
            </p>

            <div className="mt-3 flex items-center justify-center gap-1.5">
              {GLIMMERFALL_CARDS.map((card, i) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setGalleryIndex(i);
                  }}
                  aria-label={`Show ${card.name}`}
                  aria-current={i === galleryIndex ? "true" : undefined}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === galleryIndex
                      ? "w-5 bg-[#F2A900]"
                      : "w-1.5 bg-slate-600 hover:bg-slate-400"
                  )}
                />
              ))}
            </div>

            <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
              Swipe · arrow keys · tap outside or Esc to close
            </p>
          </div>
        </div>,
        document.body
      )
        : null}
    </>
  );
}
