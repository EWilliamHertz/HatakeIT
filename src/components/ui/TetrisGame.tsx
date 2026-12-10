"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownToLine, Loader2, Pause, Play, RotateCw, Send, Trophy } from "lucide-react";
import { SCORE_NAME_MAX, type ScoreEntry } from "@/data/scores";
import {
  fetchBlockfallLeaderboard,
  submitBlockfallScore,
} from "@/lib/firebase";

const COLS = 10;
const ROWS = 20;

type Cell = string | null;
type Board = Cell[][];

interface Piece {
  matrix: number[][];
  x: number;
  y: number;
  color: string;
}

type Status = "idle" | "running" | "paused" | "over";

interface GameState {
  board: Board;
  piece: Piece | null;
  next: number;
  score: number;
  lines: number;
  level: number;
  status: Status;
}

type Action =
  | "start"
  | "pause"
  | "restart"
  | "left"
  | "right"
  | "down"
  | "drop"
  | "rotate"
  | "tick";

const SHAPES: { name: string; color: string; matrix: number[][] }[] = [
  { name: "I", color: "#22d3ee", matrix: [[1, 1, 1, 1]] },
  { name: "J", color: "#60a5fa", matrix: [[1, 0, 0], [1, 1, 1]] },
  { name: "L", color: "#fbbf24", matrix: [[0, 0, 1], [1, 1, 1]] },
  { name: "O", color: "#a3e635", matrix: [[1, 1], [1, 1]] },
  { name: "S", color: "#34d399", matrix: [[0, 1, 1], [1, 1, 0]] },
  { name: "T", color: "#c084fc", matrix: [[0, 1, 0], [1, 1, 1]] },
  { name: "Z", color: "#fb7185", matrix: [[1, 1, 0], [0, 1, 1]] },
];

const LINE_SCORES = [0, 100, 300, 500, 800];

function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(null));
}

function nextIndex(exclude?: number): number {
  let index = Math.floor(Math.random() * SHAPES.length);
  if (exclude !== undefined && index === exclude) {
    index = (index + 1) % SHAPES.length;
  }
  return index;
}

function spawnPiece(index: number): Piece {
  const shape = SHAPES[index];
  const matrix = shape.matrix.map((row) => [...row]);
  return {
    matrix,
    x: Math.floor((COLS - matrix[0].length) / 2),
    y: 0,
    color: shape.color,
  };
}

function rotateMatrix(matrix: number[][]): number[][] {
  return matrix[0].map((_, column) => matrix.map((row) => row[column]).reverse());
}

function collides(board: Board, matrix: number[][], x: number, y: number): boolean {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;
      const boardX = x + c;
      const boardY = y + r;
      if (boardX < 0 || boardX >= COLS || boardY >= ROWS) return true;
      if (boardY >= 0 && board[boardY][boardX]) return true;
    }
  }
  return false;
}

function lockPiece(board: Board, piece: Piece): { board: Board; cleared: number } {
  const merged = board.map((row) => [...row]);
  piece.matrix.forEach((row, r) => {
    row.forEach((value, c) => {
      if (!value) return;
      const y = piece.y + r;
      const x = piece.x + c;
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS) merged[y][x] = piece.color;
    });
  });

  const surviving = merged.filter((row) => row.some((cell) => !cell));
  const cleared = ROWS - surviving.length;
  while (surviving.length < ROWS) {
    surviving.unshift(Array<Cell>(COLS).fill(null));
  }
  return { board: surviving, cleared };
}

const INITIAL_STATE: GameState = {
  board: emptyBoard(),
  piece: null,
  next: 0,
  score: 0,
  lines: 0,
  level: 1,
  status: "idle",
};

function lockAndSpawn(state: GameState): GameState {
  if (!state.piece) return state;
  const { board, cleared } = lockPiece(state.board, state.piece);
  const lines = state.lines + cleared;
  const level = 1 + Math.floor(lines / 10);
  const score = state.score + LINE_SCORES[Math.min(cleared, 4)] * state.level;

  const upcoming = state.next;
  const piece = spawnPiece(upcoming);
  const next = nextIndex(upcoming);

  if (collides(board, piece.matrix, piece.x, piece.y)) {
    return { ...state, board, piece: null, score, lines, level, next, status: "over" };
  }
  return { ...state, board, piece, score, lines, level, next, status: "running" };
}

function movePiece(state: GameState, dx: number): GameState {
  if (state.status !== "running" || !state.piece) return state;
  if (!collides(state.board, state.piece.matrix, state.piece.x + dx, state.piece.y)) {
    return { ...state, piece: { ...state.piece, x: state.piece.x + dx } };
  }
  return state;
}

function softDrop(state: GameState): GameState {
  if (state.status !== "running" || !state.piece) return state;
  if (!collides(state.board, state.piece.matrix, state.piece.x, state.piece.y + 1)) {
    return { ...state, piece: { ...state.piece, y: state.piece.y + 1 } };
  }
  return lockAndSpawn(state);
}

function hardDrop(state: GameState): GameState {
  if (state.status !== "running" || !state.piece) return state;
  let y = state.piece.y;
  while (!collides(state.board, state.piece.matrix, state.piece.x, y + 1)) {
    y++;
  }
  const base = { ...state, piece: { ...state.piece, y } };
  return lockAndSpawn({ ...base, score: base.score + 2 * base.level });
}

function rotatePiece(state: GameState): GameState {
  if (state.status !== "running" || !state.piece) return state;
  const rotated = rotateMatrix(state.piece.matrix);
  for (const offset of [0, -1, 1, -2, 2]) {
    const x = state.piece.x + offset;
    if (!collides(state.board, rotated, x, state.piece.y)) {
      return { ...state, piece: { ...state.piece, matrix: rotated, x } };
    }
  }
  return state;
}

function reduce(state: GameState, action: Action): GameState {
  switch (action) {
    case "start":
      if (state.status === "running") return state;
      return {
        ...state,
        status: "running",
        piece: state.piece ?? spawnPiece(state.next),
        next: nextIndex(state.next),
      };
    case "pause":
      if (state.status === "running") return { ...state, status: "paused" };
      if (state.status === "paused") return { ...state, status: "running" };
      return state;
    case "restart":
      return {
        ...INITIAL_STATE,
        board: emptyBoard(),
        next: nextIndex(),
        status: "running",
        piece: spawnPiece(nextIndex()),
      };
    case "left":
      return movePiece(state, -1);
    case "right":
      return movePiece(state, 1);
    case "down":
      return softDrop(state);
    case "drop":
      return hardDrop(state);
    case "rotate":
      return rotatePiece(state);
    case "tick":
      if (state.status !== "running") return state;
      if (!state.piece) {
        return { ...state, piece: spawnPiece(state.next), next: nextIndex(state.next) };
      }
      if (!collides(state.board, state.piece.matrix, state.piece.x, state.piece.y + 1)) {
        return { ...state, piece: { ...state.piece, y: state.piece.y + 1 } };
      }
      return lockAndSpawn(state);
    default:
      return state;
  }
}

const KEY_MAP: Record<string, Action> = {
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
  arrowdown: "down",
  s: "down",
  arrowup: "rotate",
  w: "rotate",
  " ": "drop",
  p: "pause",
  r: "restart",
  enter: "start",
};

export default function TetrisGame() {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [keyboardArmed, setKeyboardArmed] = useState(false);
  const [leaderboard, setLeaderboard] = useState<{
    entries: ScoreEntry[];
    total: number;
  }>({ entries: [], total: 0 });
  const [playerName, setPlayerName] = useState("");
  const [submitState, setSubmitState] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  );
  const [myRank, setMyRank] = useState<number | null>(null);
  const [myScore, setMyScore] = useState<number | null>(null);

  const stickRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const gestureRef = useRef<{ vertical: string | null; lastHorizontal: number; lastVertical: number }>({
    vertical: null,
    lastHorizontal: 0,
    lastVertical: 0,
  });

  const dispatch = useCallback((action: Action) => {
    setState((current) => reduce(current, action));
  }, []);

  const loadLeaderboard = useCallback(async () => {
    try {
      const data = await fetchBlockfallLeaderboard();
      setLeaderboard({ entries: data.entries, total: data.total });
      return;
    } catch {
      // Firestore unreachable or rules not deployed — fall back to the scores API
    }
    try {
      const res = await fetch("/api/scores", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { entries?: ScoreEntry[]; total?: number };
      setLeaderboard({ entries: data.entries ?? [], total: data.total ?? 0 });
    } catch {
      // Leaderboard is optional; the game keeps working offline
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
    try {
      const saved = window.localStorage.getItem("blockfall-name");
      if (saved) setPlayerName(saved);
    } catch {
      // Storage can be unavailable in private modes
    }
  }, [loadLeaderboard]);

  useEffect(() => {
    if (state.status === "running") {
      setSubmitState("idle");
      setMyRank(null);
      setMyScore(null);
    }
  }, [state.status]);

  const submitScore = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (state.score <= 0) return;
      const name = playerName.trim() || "Anonymous";
      setSubmitState("sending");

      const remember = () => {
        try {
          window.localStorage.setItem("blockfall-name", name);
        } catch {
          // Ignore storage failures
        }
      };

      try {
        let result: { entries: ScoreEntry[]; total: number; rank: number };
        try {
          result = await submitBlockfallScore({
            name,
            score: state.score,
            lines: state.lines,
            level: state.level,
          });
        } catch {
          // Firestore write blocked — fall back to the scores API
          const res = await fetch("/api/scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              score: state.score,
              lines: state.lines,
              level: state.level,
            }),
          });
          if (!res.ok) throw new Error("Score rejected");
          const data = (await res.json()) as {
            entries?: ScoreEntry[];
            total?: number;
            rank?: number;
          };
          result = {
            entries: data.entries ?? [],
            total: data.total ?? 0,
            rank: data.rank ?? 1,
          };
        }

        setLeaderboard({ entries: result.entries, total: result.total });
        setMyRank(result.rank);
        setMyScore(state.score);
        setSubmitState("done");
        remember();
      } catch {
        setSubmitState("error");
      }
    },
    [playerName, state.level, state.lines, state.score]
  );

  useEffect(() => {
    if (state.status !== "running") return;
    const delay = Math.max(90, 800 - (state.level - 1) * 65);
    const timer = window.setInterval(() => {
      setState((current) => reduce(current, "tick"));
    }, delay);
    return () => window.clearInterval(timer);
  }, [state.status, state.level]);

  useEffect(() => {
    if (!keyboardArmed) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const action = KEY_MAP[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      dispatch(action);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch, keyboardArmed]);

  const handlePointer = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current || !stickRef.current) return;
      const rect = stickRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const max = rect.width / 2 - 18;
      let dx = event.clientX - centerX;
      let dy = event.clientY - centerY;
      const distance = Math.hypot(dx, dy);
      if (distance > max) {
        dx = (dx / distance) * max;
        dy = (dy / distance) * max;
      }
      setKnob({ x: dx, y: dy });

      const deadZone = 14;
      const now = Date.now();
      const gesture = gestureRef.current;
      const horizontal = Math.abs(dx) > Math.abs(dy);

      if (horizontal && Math.abs(dx) > deadZone) {
        if (now - gesture.lastHorizontal > 120) {
          gesture.lastHorizontal = now;
          dispatch(dx < 0 ? "left" : "right");
        }
        gesture.vertical = null;
        return;
      }

      if (Math.abs(dy) > deadZone) {
        if (dy < 0) {
          if (gesture.vertical !== "up") {
            gesture.vertical = "up";
            dispatch("rotate");
          }
        } else if (now - gesture.lastVertical > 70) {
          gesture.vertical = "down";
          gesture.lastVertical = now;
          dispatch("down");
        }
        return;
      }

      gesture.vertical = null;
    },
    [dispatch]
  );

  const startDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      draggingRef.current = true;
      gestureRef.current = { vertical: null, lastHorizontal: 0, lastVertical: 0 };
      if (state.status === "idle" || state.status === "over") dispatch("start");
      event.currentTarget.setPointerCapture(event.pointerId);
      setKeyboardArmed(true);
      handlePointer(event);
    },
    [dispatch, handlePointer, state.status]
  );

  const endDrag = useCallback(() => {
    draggingRef.current = false;
    setKnob({ x: 0, y: 0 });
    gestureRef.current = { vertical: null, lastHorizontal: 0, lastVertical: 0 };
  }, []);

  const display = useMemo(() => {
    const grid = state.board.map((row) => [...row]);
    const piece = state.piece;
    if (piece) {
      piece.matrix.forEach((row, r) => {
        row.forEach((value, c) => {
          if (!value) return;
          const y = piece.y + r;
          const x = piece.x + c;
          if (y >= 0 && y < ROWS && x >= 0 && x < COLS) grid[y][x] = piece.color;
        });
      });
    }
    return grid;
  }, [state.board, state.piece]);

  const preview = useMemo(() => SHAPES[state.next].matrix, [state.next]);
  const isRunning = state.status === "running";

  return (
    <div className="nordic-card metallic-sheen overflow-hidden p-4 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
        {/* Board */}
        <div className="order-1 mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:mx-0">
          <div
            className="relative overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] p-1.5 shadow-ice-md"
            onPointerDown={() => setKeyboardArmed(true)}
          >
            <div
              className="grid gap-[2px]"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
              role="grid"
              aria-label="Blockfall game board"
            >
              {display.map((row, r) =>
                row.map((cell, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="aspect-square rounded-[2px]"
                    style={
                      cell
                        ? {
                            backgroundColor: cell,
                            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22), 0 0 8px rgba(34,211,238,0.25)",
                          }
                        : {
                            backgroundColor: "rgba(8,21,38,0.85)",
                            boxShadow: "inset 0 0 0 1px rgba(56,189,248,0.08)",
                          }
                    }
                  />
                ))
              )}
            </div>

            {state.status !== "running" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#050B14]/88 px-4 text-center backdrop-blur-sm">
                <p className="font-display text-lg font-bold text-white">
                  {state.status === "over"
                    ? "Grid Locked"
                    : state.status === "paused"
                    ? "Paused"
                    : "Nordic Blockfall"}
                </p>
                {state.status === "over" ? (
                  <p className="font-mono text-[11px] text-cyan-300">
                    Score {state.score.toLocaleString("sv-SE")} · {state.lines} lines
                  </p>
                ) : (
                  <p className="font-mono text-[11px] leading-relaxed text-slate-300/85">
                    Stack the falling blocks. Clear four rows to score big.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => dispatch(state.status === "over" ? "restart" : "start")}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-sky-500/25 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-sky-500/35"
                >
                  <Play className="h-3.5 w-3.5" />
                  {state.status === "over" ? "Play Again" : "Start Game"}
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* HUD + controls */}
        <div className="order-3 flex flex-1 flex-col gap-4 lg:order-2">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Score", value: state.score.toLocaleString("sv-SE") },
              { label: "Lines", value: String(state.lines) },
              { label: "Level", value: String(state.level) },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-sky-400/20 bg-[#050B14]/80 px-2.5 py-2 text-center"
              >
                <p className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
                  {stat.label}
                </p>
                <p className="font-display text-base font-bold text-cyan-200">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-sky-400/20 bg-[#050B14]/80 px-3 py-2.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Next
            </span>
            <div className="grid grid-cols-4 gap-[2px]">
              {Array.from({ length: 16 }, (_, index) => {
                const r = Math.floor(index / 4);
                const c = index % 4;
                const filled = preview[r]?.[c];
                return (
                  <div
                    key={index}
                    className="h-3 w-3 rounded-[2px]"
                    style={{
                      backgroundColor: filled ? SHAPES[state.next].color : "rgba(8,21,38,0.85)",
                      boxShadow: filled
                        ? "inset 0 0 0 1px rgba(255,255,255,0.2)"
                        : "inset 0 0 0 1px rgba(56,189,248,0.08)",
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Mobile analog stick — pulled directly under the board */}
          <div className="order-first flex items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-3 sm:hidden">
            <div
              ref={stickRef}
              onPointerDown={startDrag}
              onPointerMove={handlePointer}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className="relative flex h-28 w-28 shrink-0 touch-none select-none items-center justify-center rounded-full border border-sky-400/30 bg-[#081526]"
              style={{ touchAction: "none" }}
              aria-label="Movement stick: drag left, right, down or up"
            >
              <div className="absolute inset-3 rounded-full border border-sky-400/15" />
              <div
                className="h-12 w-12 rounded-full border border-cyan-300/60 bg-gradient-to-br from-sky-500/50 to-cyan-400/40 shadow-ice-sm"
                style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <p className="font-mono text-[10px] leading-relaxed text-slate-400">
                Drag the stick: ← → move, ↓ drop, ↑ rotate.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => dispatch("rotate")}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-400/30 bg-[#0B192C] text-xs font-semibold text-cyan-200"
                  aria-label="Rotate piece"
                >
                  <RotateCw className="h-4 w-4" />
                  Spin
                </button>
                <button
                  type="button"
                  onClick={() => dispatch("drop")}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-400/30 bg-[#0B192C] text-xs font-semibold text-cyan-200"
                  aria-label="Drop piece"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  Drop
                </button>
              </div>
            </div>
          </div>

          {/* Desktop controls */}
          <div className="hidden sm:block">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setKeyboardArmed(true);
                  dispatch("pause");
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C] text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300/60"
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isRunning ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={() => dispatch("restart")}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C] text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-300/60"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={() => {
                  setKeyboardArmed(true);
                  dispatch("rotate");
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C] text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300/60"
              >
                <RotateCw className="h-4 w-4" />
                Rotate
              </button>
              <button
                type="button"
                onClick={() => {
                  setKeyboardArmed(true);
                  dispatch("drop");
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-[#0B192C] text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-300/60"
              >
                <ArrowDownToLine className="h-4 w-4" />
                Hard Drop
              </button>
            </div>

            <div className="mt-3 space-y-1 rounded-xl border border-sky-400/15 bg-[#050B14]/70 px-3 py-2.5 font-mono text-[10px] text-slate-400">
              <p className="text-cyan-300">
                {keyboardArmed ? "Keyboard armed" : "Click the board once to arm the keyboard"}
              </p>
              <p>Move: A / D or ← / → · Soft drop: S / ↓ · Rotate: W / ↑</p>
              <p>Hard drop: Space · Pause: P · Restart: R</p>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="mt-6 border-t border-sky-400/15 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-white">
            <Trophy className="h-4 w-4 text-cyan-300" />
            Top 10 Scorers
          </h3>
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
            {leaderboard.total > 0
              ? `${leaderboard.total} ${leaderboard.total === 1 ? "run" : "runs"} recorded`
              : "No runs recorded yet"}
          </span>
        </div>

        <form
          onSubmit={submitScore}
          className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <input
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            maxLength={SCORE_NAME_MAX}
            placeholder="Your name"
            aria-label="Name to show on the leaderboard"
            className="min-h-[42px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/85 px-3.5 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-300/70 focus:outline-none sm:max-w-[220px]"
          />
          <button
            type="submit"
            disabled={submitState === "sending" || state.score <= 0}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-cyan-300/60 bg-sky-500/20 px-4 py-2 font-mono text-xs font-semibold text-white transition-colors hover:bg-sky-500/35 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitState === "sending" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 text-cyan-300" />
            )}
            {state.score > 0
              ? `Submit ${state.score.toLocaleString("sv-SE")}`
              : "Play a run to submit"}
          </button>
        </form>

        {submitState === "error" ? (
          <p className="mt-2 font-mono text-[11px] text-rose-300">
            That score could not be saved. Try again.
          </p>
        ) : null}

        <ol className="mt-3 space-y-1.5">
          {leaderboard.entries.map((entry, index) => (
            <li
              key={`${entry.createdAt}-${entry.name}-${index}`}
              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 font-mono text-xs ${
                index === 0
                  ? "border-cyan-300/50 bg-sky-500/10 text-white"
                  : "border-sky-400/15 bg-[#050B14]/70 text-slate-300"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="w-6 shrink-0 text-slate-500">#{index + 1}</span>
                <span className="truncate">{entry.name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-3">
                <span className="hidden text-[10px] text-slate-500 sm:inline">
                  {entry.lines} lines
                </span>
                <span className="font-semibold text-cyan-200">
                  {entry.score.toLocaleString("sv-SE")}
                </span>
              </span>
            </li>
          ))}
        </ol>

        {leaderboard.entries.length === 0 ? (
          <p className="mt-3 font-mono text-[11px] text-slate-400">
            Nothing on the board yet — finish a run and claim first place.
          </p>
        ) : null}

        {myRank !== null && myRank > leaderboard.entries.length ? (
          <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-cyan-300/50 bg-sky-500/10 px-3 py-2 font-mono text-xs text-white">
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="w-6 shrink-0 text-cyan-300">#{myRank}</span>
              <span className="truncate">{playerName.trim() || "You"} (you)</span>
            </span>
            <span className="shrink-0 font-semibold text-cyan-200">
              {(myScore ?? state.score).toLocaleString("sv-SE")}
            </span>
          </div>
        ) : null}

        {myRank !== null && leaderboard.total > 0 ? (
          <p className="mt-2 font-mono text-[11px] text-cyan-300">
            You ranked #{myRank} of {leaderboard.total}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
