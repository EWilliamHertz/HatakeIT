"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Check,
  ChevronRight,
  Gamepad2,
  Layers,
  MapPin,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { WorldHandle } from "@/components/memoirs/YstadWorld";
import {
  advanceStep,
  buyBoosterPacks,
  chapters,
  createInitialState,
  places,
  type GameState,
} from "@/data/memoir-game";

// Phaser touches the browser at module scope, so the world is client-only.
const YstadWorld = dynamic(() => import("@/components/memoirs/YstadWorld"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#121417] font-mono text-[10px] uppercase tracking-widest text-amber-300">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
      Arriving in Ystad…
    </div>
  ),
});

const TeaserContext = createContext<{ openTeaser: () => void } | null>(null);

export function BookTeaserProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openTeaser = useCallback(() => setOpen(true), []);

  return (
    <TeaserContext.Provider value={{ openTeaser }}>
      {children}
      <BookTeaserModal open={open} onClose={() => setOpen(false)} />
    </TeaserContext.Provider>
  );
}

export function BookTeaserButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ctx = useContext(TeaserContext);
  return (
    <button type="button" onClick={() => ctx?.openTeaser()} className={className}>
      {children}
    </button>
  );
}

const KEYCAP =
  "inline-flex min-w-[22px] items-center justify-center rounded border border-slate-500/50 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-200";

function BookTeaserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [chapter, setChapter] = useState(1);
  const [state, setState] = useState<GameState>(() => createInitialState(1));
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [walking, setWalking] = useState(false);
  const [near, setNear] = useState(false);
  const [mathAnswer, setMathAnswer] = useState<string | null>(null);
  const [packMessage, setPackMessage] = useState("");
  const worldRef = useRef<WorldHandle | null>(null);

  const currentChapter = chapters[chapter];
  const beat = currentChapter?.beats[state.step];
  const finished = !beat;
  const currentPlace = useMemo(
    () => places.find((place) => place.id === beat?.place),
    [beat?.place]
  );

  useEffect(() => {
    if (!open) {
      setWalking(false);
      setDialogueOpen(false);
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const closeDialogue = useCallback(() => {
    setDialogueOpen(false);
    setMathAnswer(null);
    setPackMessage("");
  }, []);

  const advance = useCallback(() => {
    const nextBeat = currentChapter?.beats[state.step + 1];
    setState(advanceStep);
    setMathAnswer(null);
    setPackMessage("");

    // Walk to the next memory with its text already on screen, rather than
    // letting the story jump to a new place while the character stands still.
    if (nextBeat && nextBeat.place !== beat?.place) {
      setWalking(true);
      setDialogueOpen(true);
      worldRef.current?.walkTo(nextBeat.place, () => setWalking(false));
    } else {
      setWalking(false);
      setDialogueOpen(false);
    }
  }, [currentChapter, state.step, beat?.place]);

  const goToChapter = useCallback((next: number) => {
    worldRef.current?.stopWalk();
    setChapter(next);
    setState(createInitialState(next));
    setDialogueOpen(false);
    setWalking(false);
    setMathAnswer(null);
    setPackMessage("");
    setNear(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (dialogueOpen) closeDialogue();
        else onClose();
        return;
      }
      if ((event.key === "e" || event.key === "E") && !dialogueOpen && beat) {
        event.preventDefault();
        setDialogueOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, dialogueOpen, beat, closeDialogue, onClose]);

  if (!open) return null;

  const buyPacks = (count: number) => {
    setState((previous) => {
      const updated = buyBoosterPacks(previous, count);
      setPackMessage(
        updated.packsBought >= 12
          ? "That's 12 packs — 420 SEK spent, exactly 80 left. Ashab pulled a foil Tezzeret the Seeker worth 500 SEK. Your collection stands at 225 cards."
          : `${count} pack${count > 1 ? "s" : ""} opened with Ashab. ${
              updated.packsBought
            }/12 packs · ${updated.cash} SEK left · ${updated.cards} cards.`
      );
      return updated;
    });
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-stretch justify-center bg-[#02060C]/95 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Book teaser — playable prologue"
    >
      <div className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden border border-sky-400/25 bg-[#050B14] shadow-[0_0_80px_rgba(56,189,248,0.15)] sm:h-[92vh] sm:rounded-2xl">
        {/* Header */}
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-sky-400/15 bg-[#071120]/90 px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-300/80 sm:text-[10px]">
              <Gamepad2 className="h-3 w-3" /> Book teaser
              <span className="text-slate-600">/</span>
              <span className="text-slate-400">Playable prologue</span>
            </p>
            <h2 className="mt-1 truncate font-display text-lg font-bold text-white sm:text-xl">
              Memoirs from the Psych Ward
              <span className="ml-2 font-mono text-[10px] font-normal uppercase tracking-widest text-slate-400">
                Ystad · 2006–2013
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book teaser"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-[#0B192C]/80 text-slate-300 transition-colors hover:border-cyan-300/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Chapter tabs */}
        <div className="flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto border-b border-sky-400/15 bg-[#050B14] px-3 py-2 sm:flex-wrap sm:overflow-visible sm:px-5">
          {Object.entries(chapters).map(([key, data]) => {
            const id = Number(key);
            const active = id === chapter;
            return (
              <button
                key={key}
                type="button"
                onClick={() => goToChapter(id)}
                aria-pressed={active}
                className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] transition-colors ${
                  active
                    ? "border-cyan-300/60 bg-sky-500/25 text-white"
                    : "border-sky-400/15 bg-[#0B192C]/50 text-slate-400 hover:border-sky-400/40 hover:text-white"
                }`}
              >
                <span className="text-slate-500">0{id}</span>
                <span className="max-w-[130px] truncate sm:max-w-none">{data.title}</span>
                <span className="text-slate-500">· {data.age}</span>
              </button>
            );
          })}
          <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-widest text-slate-500 sm:inline">
            {state.step}/{currentChapter?.beats.length ?? 0} beats
          </span>
        </div>

        {/* World */}
        <div className="relative flex-1 overflow-hidden bg-[#121417]">
          <YstadWorld
            key={chapter}
            target={beat?.place ?? ""}
            chapter={chapter}
            paused={dialogueOpen || finished}
            onNear={setNear}
            onInteract={() => setDialogueOpen(true)}
            onPosition={() => undefined}
            handle={worldRef}
          />

          {/* Top overlay: location + objective */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-3 pb-8 sm:p-4">
            <div className="min-w-0 rounded-lg border border-sky-400/25 bg-[#050B14]/85 px-2.5 py-1.5 backdrop-blur">
              <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-cyan-300">
                <MapPin className="h-3 w-3" /> Ystad
              </p>
              <p className="mt-0.5 truncate text-[11px] font-semibold text-white sm:text-xs">
                {finished ? "Chapter complete" : currentPlace?.name ?? beat?.title}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  worldRef.current?.stopWalk();
                  setWalking(false);
                  worldRef.current?.travel(beat?.place ?? "apartment");
                }}
                disabled={!beat}
                className="pointer-events-auto inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14]/85 px-2.5 font-mono text-[10px] text-sky-200 backdrop-blur transition-colors hover:border-cyan-300/60 hover:text-white disabled:opacity-40"
              >
                <MapPin className="h-3 w-3" /> Go to memory
              </button>
              <button
                type="button"
                onClick={() => goToChapter(chapter)}
                aria-label="Restart chapter"
                className="pointer-events-auto inline-flex h-[32px] w-[32px] items-center justify-center rounded-lg border border-sky-400/25 bg-[#050B14]/85 text-slate-300 backdrop-blur transition-colors hover:border-cyan-300/60 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Inventory strip */}
          <div className="pointer-events-none absolute left-3 top-[62px] flex max-w-[70%] flex-wrap gap-1.5 sm:left-4 sm:top-[74px]">
            {state.cash > 0 && (
              <span className="rounded border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                {state.cash.toLocaleString("sv-SE")} SEK
              </span>
            )}
            {state.cards > 0 && (
              <span className="inline-flex items-center gap-1 rounded border border-cyan-300/30 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] text-cyan-100">
                <Layers className="h-3 w-3" /> {state.cards} cards
              </span>
            )}
            {state.debt > 0 && (
              <span className="rounded border border-rose-400/30 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] text-rose-200">
                −{state.debt.toLocaleString("sv-SE")} credit
              </span>
            )}
            {state.portions > 0 && (
              <span className="inline-flex items-center gap-1 rounded border border-amber-300/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-100">
                <Backpack className="h-3 w-3" /> {state.portions} × 25g
              </span>
            )}
          </div>

          {/* Objective prompt */}
          {beat && !dialogueOpen && (
            <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pb-4 sm:p-4">
              <button
                type="button"
                onClick={() => setDialogueOpen(true)}
                className="group flex max-w-xl items-center gap-3 rounded-xl border border-amber-300/40 bg-[#0B192C]/95 px-3.5 py-2.5 text-left shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur transition-colors hover:border-amber-300/80"
              >
                <span className={KEYCAP}>E</span>
                <span className="min-w-0">
                  <span className="block font-mono text-[9px] uppercase tracking-widest text-amber-300/80">
                    {near ? "You are here" : "Objective"}
                  </span>
                  <span className="block truncate text-xs font-semibold text-white sm:text-sm">
                    {beat.title}
                  </span>
                </span>
                <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          )}

          {/* Touch D-pad */}
          <div className="absolute bottom-[86px] left-3 z-30 grid grid-cols-3 grid-rows-3 gap-1 sm:bottom-4 sm:left-4">
            {(
              [
                ["UP", "col-start-2 row-start-1"],
                ["LEFT", "col-start-1 row-start-2"],
                ["DOWN", "col-start-2 row-start-3"],
                ["RIGHT", "col-start-3 row-start-2"],
              ] as const
            ).map(([dir, position]) => (
              <button
                key={dir}
                type="button"
                aria-label={`Walk ${dir.toLowerCase()}`}
                className={`h-8 w-8 rounded-md border border-white/15 bg-black/45 font-mono text-[10px] text-slate-200 backdrop-blur active:bg-cyan-500/30 ${position}`}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  worldRef.current?.move(dir, true);
                }}
                onPointerUp={() => worldRef.current?.move(dir, false)}
                onPointerCancel={() => worldRef.current?.move(dir, false)}
                onPointerLeave={() => worldRef.current?.move(dir, false)}
              >
                {dir === "UP" ? "▲" : dir === "DOWN" ? "▼" : dir === "LEFT" ? "◀" : "▶"}
              </button>
            ))}
          </div>

          {/* Dialogue */}
          {dialogueOpen && beat && (
            <div className="absolute inset-x-0 bottom-0 z-40 max-h-[62%] overflow-y-auto border-t border-amber-300/30 bg-[#050B14] p-3.5 shadow-[0_-16px_40px_rgba(0,0,0,0.55)] sm:p-5">
              <div className="mx-auto flex max-w-3xl flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-300/40 bg-amber-400/10 font-mono text-sm font-bold text-amber-200">
                      {beat.speaker.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white sm:text-sm">
                        {beat.speaker}
                      </span>
                      <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-500">
                        {beat.source}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDialogue}
                    aria-label="Close memory"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-400/20 text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-[13px] leading-relaxed text-slate-200 sm:text-sm">
                  {beat.text}
                </p>

                {beat.challenge?.kind === "packs" && (
                  <div className="rounded-lg border border-amber-300/25 bg-amber-400/5 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-amber-200">
                      <span>
                        PACKS {state.packsBought}/12
                      </span>
                      <span>SPENT {state.packsBought * 35}/420 SEK</span>
                      <span className="text-emerald-300">WALLET {state.cash} SEK</span>
                      <span className="text-cyan-200">+{state.packsBought * 15} cards</span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-amber-100/90">
                      {packMessage ||
                        "Take turns ripping Shards of Alara. 35 SEK a pack, 15 cards each — buy in intervals until 12 packs are gone."}
                    </p>
                    {state.packsBought < 12 ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {[1, 2, 3].map((count) =>
                          state.packsBought + count <= 12 ? (
                            <button
                              key={count}
                              type="button"
                              onClick={() => buyPacks(count)}
                              className="inline-flex min-h-[34px] items-center rounded-lg bg-amber-400 px-2.5 font-mono text-[10px] font-bold text-slate-950 hover:bg-amber-300"
                            >
                              Buy {count} · {count * 35} SEK
                            </button>
                          ) : null
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={advance}
                        className="mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        Keep 80 SEK &amp; move on <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {beat.challenge?.kind === "math" && (
                  <div className="rounded-lg border border-cyan-300/25 bg-cyan-500/5 p-3">
                    <p className="font-mono text-[11px] text-cyan-100">{beat.challenge.prompt}</p>
                    {mathAnswer === beat.challenge.answer ? (
                      <p className="mt-2 text-[11px] leading-relaxed text-emerald-200">
                        {beat.challenge.success}
                      </p>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {beat.challenge.options.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setMathAnswer(option)}
                            className="min-h-[34px] rounded-lg border border-cyan-300/30 bg-[#0B192C] px-3 font-mono text-[11px] text-cyan-100 hover:border-cyan-300/80 hover:text-white"
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}
                    {mathAnswer && mathAnswer !== beat.challenge.answer && (
                      <p className="mt-2 font-mono text-[10px] text-rose-300">
                        Yassir is already writing. Try again.
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={advance}
                  disabled={
                    walking ||
                    (beat.challenge?.kind === "packs"
                      ? state.packsBought < 12
                      : beat.challenge?.kind === "math"
                      ? mathAnswer !== beat.challenge.answer
                      : false)
                  }
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 text-xs font-semibold text-white transition-colors hover:bg-sky-500/35 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  {walking ? (
                    <>
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-cyan-200 border-t-transparent" />
                      Walking to {currentPlace?.name ?? "the next memory"}…
                    </>
                  ) : (
                    <>
                      {beat.action}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                {walking && (
                  <button
                    type="button"
                    onClick={() => {
                      worldRef.current?.stopWalk();
                      worldRef.current?.travel(beat.place);
                      setWalking(false);
                    }}
                    className="self-center font-mono text-[10px] uppercase tracking-widest text-slate-500 underline-offset-4 transition-colors hover:text-cyan-300 hover:underline"
                  >
                    Skip the walk
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Chapter complete */}
          {finished && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-[#02060C]/90 p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-300/50 bg-emerald-500/15 text-emerald-300">
                <Check className="h-5 w-5" />
              </span>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300">
                Chapter complete
              </p>
              <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                {currentChapter?.title}
              </h3>
              <p className="max-w-sm text-xs leading-relaxed text-slate-300 sm:text-sm">
                {chapter === 1 &&
                  "60-card deck built · 180 cards cracked + 45 draft bulk. Five years pass in Ystad; William is now known everywhere as Hugo."}
                {chapter === 2 &&
                  "First kiss with Gloria, anime marathons, and the first joint on the Ardenner bench with Qlino and Mackan."}
                {chapter === 3 &&
                  "Credit repaid, 2,000 SEK retained — and a supplier, four partners and a ledger that does not close."}
              </p>
              <div className="mt-1 flex flex-wrap justify-center gap-2">
                {chapter < 3 ? (
                  <button
                    type="button"
                    onClick={() => goToChapter(chapter + 1)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-300/50 bg-sky-500/25 px-4 text-xs font-semibold text-white hover:bg-sky-500/40"
                  >
                    Chapter {chapter + 1}: {chapters[chapter + 1]?.title}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <a
                    href="#where-to-buy"
                    onClick={onClose}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-300/50 bg-amber-400/20 px-4 text-xs font-semibold text-amber-100 hover:bg-amber-400/30"
                  >
                    <BookOpen className="h-4 w-4" /> Read the rest in the book
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => goToChapter(chapter)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-sky-400/25 bg-[#0B192C]/70 px-4 font-mono text-[11px] text-sky-200 hover:border-cyan-300/60 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Replay
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-sky-400/15 bg-[#071120]/90 px-4 py-2.5 font-mono text-[10px] text-slate-400 sm:px-6">
          <span className="flex items-center gap-1.5">
            <span className={KEYCAP}>W A S D</span> move
            <span className={KEYCAP}>E</span> interact
            <span className={KEYCAP}>Esc</span> close
          </span>
          <span className="flex items-center gap-1.5 text-slate-500">
            <Sparkles className="h-3 w-3 text-cyan-300/80" />
            Adapted from the memoir · a recollection, not a celebration
          </span>
        </footer>
      </div>
    </div>
  );
}

export default BookTeaserProvider;
