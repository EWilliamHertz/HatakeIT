"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Headphones,
  Pause,
  Play,
  Radio,
  X,
} from "lucide-react";
import { FOUNDER_MEMO_SECTIONS } from "@/data/memo";
import { cn } from "@/lib/utils";

type MemoMode = "audio" | "narration";

interface MemoContextValue {
  sectionIndex: number;
  isPlaying: boolean;
  /** Whether the mini player is currently visible. */
  floating: boolean;
  /** Whether the mini player should stay pinned across visits. */
  pinned: boolean;
  mode: MemoMode;
  progress: number;
  elapsedLabel: string;
  totalLabel: string;
  setFloating: (next: boolean) => void;
  closeFloating: () => void;
  toggle: () => void;
  goToSection: (index: number) => void;
  step: (direction: number) => void;
}

const MemoContext = createContext<MemoContextValue | null>(null);

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function MemoProvider({ children }: { children: React.ReactNode }) {
  const [sectionIndex, setSectionIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [floating, setFloatingState] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [mode, setMode] = useState<MemoMode>("audio");
  const [progress, setProgress] = useState(0);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingRef = useRef(false);
  const cursorRef = useRef(0);
  const autoAdvanceRef = useRef(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("hatake_memo_floating");
    if (saved === "1") {
      setPinned(true);
      setFloatingState(true);
    }
  }, []);

  // Whenever playback starts, show the mini player so it follows the listener
  // to every page instead of leaving audio running with no visible controls.
  useEffect(() => {
    if (isPlaying) setFloatingState(true);
  }, [isPlaying]);

  const stopNarration = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const setFloating = useCallback((next: boolean) => {
    setPinned(next);
    window.localStorage.setItem("hatake_memo_floating", next ? "1" : "0");
    if (next) setFloatingState(true);
  }, []);

  const closeFloating = useCallback(() => {
    setFloatingState(false);
    setPinned(false);
    window.localStorage.setItem("hatake_memo_floating", "0");

    if (mode === "narration") {
      playingRef.current = false;
      stopNarration();
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, [mode, stopNarration]);

  const narrate = useCallback(
    (index: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      stopNarration();
      setMode("narration");
      setSectionIndex(index);
      const section = FOUNDER_MEMO_SECTIONS[index];
      if (!section) return;
      const lines = section.paragraphs.filter(
        (line) => line.trim() && !line.trim().startsWith("[")
      );
      cursorRef.current = 0;
      playingRef.current = true;
      setIsPlaying(true);

      const speakNext = () => {
        if (!playingRef.current) return;
        if (cursorRef.current >= lines.length) {
          const nextIndex = index + 1;
          if (nextIndex < FOUNDER_MEMO_SECTIONS.length) {
            narrate(nextIndex);
          } else {
            playingRef.current = false;
            setIsPlaying(false);
            setProgress(1);
          }
          return;
        }
        const utterance = new SpeechSynthesisUtterance(lines[cursorRef.current]);
        cursorRef.current += 1;
        utterance.rate = 0.98;
        utterance.pitch = 1;
        utterance.onend = () => speakNext();
        window.speechSynthesis.speak(utterance);
      };

      speakNext();
    },
    [stopNarration]
  );

  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      narrate(sectionIndex);
      return;
    }
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => narrate(sectionIndex));
  }, [narrate, sectionIndex]);

  const toggle = useCallback(() => {
    if (mode === "narration" || !audioRef.current) {
      if (isPlaying) {
        playingRef.current = false;
        setIsPlaying(false);
        if ("speechSynthesis" in window) window.speechSynthesis.pause();
      } else if ("speechSynthesis" in window && window.speechSynthesis.paused) {
        playingRef.current = true;
        setIsPlaying(true);
        window.speechSynthesis.resume();
      } else {
        narrate(sectionIndex);
      }
      return;
    }

    const audio = audioRef.current;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      playAudio();
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [isPlaying, mode, narrate, playAudio, sectionIndex]);

  const goToSection = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(FOUNDER_MEMO_SECTIONS.length - 1, index));

      if (clamped === sectionIndex) {
        if (mode === "audio") {
          if (audioRef.current) audioRef.current.currentTime = 0;
          if (isPlaying) playAudio();
        } else if (isPlaying) {
          narrate(clamped);
        }
        return;
      }

      autoAdvanceRef.current = isPlaying && mode === "audio";
      setSectionIndex(clamped);
      setProgress(0);
      setAudioTime(0);
      setAudioDuration(0);

      if (mode === "narration" && isPlaying) {
        narrate(clamped);
      }
    },
    [isPlaying, mode, narrate, playAudio, sectionIndex]
  );

  // When the section changes while audio is playing (next/previous or the end
  // of a part), the new source is already attached, so keep the queue going.
  useEffect(() => {
    if (!autoAdvanceRef.current) return;
    autoAdvanceRef.current = false;
    const nextSection = FOUNDER_MEMO_SECTIONS[sectionIndex];
    if (mode === "audio" && nextSection) playAudio();
  }, [mode, playAudio, sectionIndex]);

  const step = useCallback(
    (direction: number) => {
      goToSection(sectionIndex + direction);
    },
    [goToSection, sectionIndex]
  );

  useEffect(() => {
    if (mode !== "audio") return;
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => {
      setAudioTime(audio.currentTime);
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    };
    const onLoaded = () => setAudioDuration(audio.duration || 0);
    const onEnded = () => {
      if (sectionIndex < FOUNDER_MEMO_SECTIONS.length - 1) {
        autoAdvanceRef.current = true;
        setProgress(0);
        setAudioTime(0);
        setAudioDuration(0);
        setSectionIndex(sectionIndex + 1);
      } else {
        setIsPlaying(false);
        setProgress(1);
      }
    };
    const onError = () => {
      setMode("narration");
      setIsPlaying(false);
      setAudioDuration(0);
    };
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [mode, sectionIndex]);

  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const elapsedLabel =
    mode === "audio" ? formatTime(audioTime) : `Chapter ${sectionIndex + 1}`;
  const totalLabel =
    mode === "audio"
      ? audioDuration
        ? formatTime(audioDuration)
        : "—"
      : `of ${FOUNDER_MEMO_SECTIONS.length}`;

  const value = useMemo<MemoContextValue>(
    () => ({
      sectionIndex,
      isPlaying,
      floating,
      pinned,
      mode,
      progress,
      elapsedLabel,
      totalLabel,
      setFloating,
      closeFloating,
      toggle,
      goToSection,
      step,
    }),
    [
      sectionIndex,
      isPlaying,
      floating,
      pinned,
      mode,
      progress,
      elapsedLabel,
      totalLabel,
      setFloating,
      closeFloating,
      toggle,
      goToSection,
      step,
    ]
  );

  return (
    <MemoContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={FOUNDER_MEMO_SECTIONS[sectionIndex].audioSrc}
        preload="metadata"
      />
      <FloatingMemoPlayer />
    </MemoContext.Provider>
  );
}

export function useMemoPlayer(): MemoContextValue {
  const context = useContext(MemoContext);
  if (!context) {
    throw new Error("useMemoPlayer must be used inside MemoProvider");
  }
  return context;
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-700/60">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#F2A900] to-cyan-300 transition-[width] duration-300"
        style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }}
      />
    </div>
  );
}

export function FounderMemo() {
  const {
    sectionIndex,
    isPlaying,
    pinned,
    mode,
    progress,
    elapsedLabel,
    totalLabel,
    setFloating,
    toggle,
    goToSection,
    step,
  } = useMemoPlayer();

  const section = FOUNDER_MEMO_SECTIONS[sectionIndex];

  return (
    <div className="nordic-card metallic-sheen overflow-hidden p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
            <Radio className="h-3.5 w-3.5" />
            Founder voice memo · past, present, future
          </p>
          <h3 className="mt-1.5 font-display text-xl font-bold text-white sm:text-2xl">
            {section.title}
          </h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            {section.cue} ·{" "}
            {mode === "audio" ? "recorded audio · auto-queues" : "device narration"}
          </p>
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-sky-400/20 bg-[#050B14]/70 px-3 py-2 text-[10px] font-medium text-slate-300">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(event) => setFloating(event.target.checked)}
            className="h-3.5 w-3.5 accent-cyan-400"
          />
          Keep player pinned
        </label>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? "Pause memo" : "Play memo"}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/70 bg-gradient-to-br from-sky-500/35 to-cyan-400/25 text-white shadow-ice-sm transition-all hover:shadow-ice-md"
        >
          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
        </button>

        <div className="min-w-0 flex-1">
          <ProgressBar value={progress} />
          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>{elapsedLabel}</span>
            <span>{totalLabel}</span>
          </div>
        </div>

        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous chapter"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/80 text-sky-200"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next chapter"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-400/25 bg-[#050B14]/80 text-sky-200"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
        {FOUNDER_MEMO_SECTIONS.map((chapter, index) => (
          <button
            key={chapter.id}
            type="button"
            onClick={() => goToSection(index)}
            className={cn(
              "min-h-[34px] shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] transition-colors",
              index === sectionIndex
                ? "border-cyan-300/70 bg-sky-500/20 text-white"
                : "border-sky-400/15 bg-[#050B14]/70 text-slate-400 hover:text-white"
            )}
          >
            {chapter.cue}
          </button>
        ))}
      </div>

      <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3.5 text-[12px] leading-relaxed text-slate-300 sm:text-sm">
        {section.paragraphs.map((paragraph, index) =>
          paragraph.trim().startsWith("[") ? (
            <p
              key={index}
              className="py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500"
            >
              {paragraph.replace(/\[|\]/g, "").toLowerCase()}
            </p>
          ) : (
            <p key={index}>{paragraph}</p>
          )
        )}
      </div>

      <p className="mt-2.5 flex items-start gap-2 text-[10px] leading-relaxed text-slate-500">
        <Headphones className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {mode === "audio"
          ? "Playing the five recorded parts from Firebase Storage. Each part queues the next one automatically, so the story keeps going without another tap."
          : "Your device voice is reading the transcript because the recording could not be loaded. The five parts still continue automatically."}
      </p>
    </div>
  );
}

export function FloatingMemoPlayer() {
  const {
    sectionIndex,
    isPlaying,
    floating,
    progress,
    toggle,
    step,
    closeFloating,
  } = useMemoPlayer();

  if (!floating) return null;
  const section = FOUNDER_MEMO_SECTIONS[sectionIndex];

  return (
    <div
      role="region"
      aria-label="Voice memo player"
      className="fixed bottom-20 right-3 z-[70] w-[min(94vw,340px)] rounded-2xl border border-cyan-300/35 bg-[#071324]/95 p-3 shadow-ice-lg backdrop-blur-xl md:bottom-5"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? "Pause memo" : "Play memo"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/60 bg-sky-500/25 text-white"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[11px] font-bold text-white">
            {section.title}
          </p>
          <p className="truncate font-mono text-[9px] uppercase tracking-wider text-slate-400">
            {section.cue} · voice memo
          </p>
        </div>
        <button
          type="button"
          onClick={closeFloating}
          aria-label="Close player and stop audio"
          title="Close player and stop audio"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/20 bg-[#050B14] text-slate-400 transition-colors hover:border-rose-400/40 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-2">
        <ProgressBar value={progress} />
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous chapter"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-sky-400/20 text-sky-200"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <span className="font-mono text-[9px] text-slate-500">
          {sectionIndex + 1} / {FOUNDER_MEMO_SECTIONS.length}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next chapter"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-sky-400/20 text-sky-200"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
