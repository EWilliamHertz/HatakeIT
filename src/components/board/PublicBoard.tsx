"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Languages,
  ListChecks,
  Radio,
} from "lucide-react";
import { subscribePublishedStudioTodos } from "@/lib/firebase";
import {
  STUDIO_TODO_SEED,
  type StudioTodo,
  type StudioTodoSeed,
} from "@/data/studio-todos";

const LANES = ["To say", "To do", "To review"] as const;

const LANE_COPY: Record<string, string> = {
  "To say": "Things I am saying out loud — promises, positions, what I tell clients.",
  "To do": "Work in progress on the studio itself.",
  "To review": "Checks I owe myself so the claims on this site stay true.",
};

function seedToTodo(seed: StudioTodoSeed, index: number): StudioTodo {
  return {
    ...seed,
    id: `seed-${index}`,
    published: true,
    translatedWith: "hatake-it-i18n",
    createdAt: new Date(2026, 11, 9 - index).toISOString(),
    updatedAt: new Date(2026, 11, 9 - index).toISOString(),
  };
}

const SEED_ITEMS = STUDIO_TODO_SEED.map(seedToTodo);

export function PublicBoard({ onStartOwn }: { onStartOwn: () => void }) {
  const [live, setLive] = useState<StudioTodo[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState<
    Record<string, "sv" | "zh" | undefined>
  >({});

  useEffect(() => {
    const unsubscribe = subscribePublishedStudioTodos(
      (items) => {
        setLive(items);
        setFailed(false);
      },
      () => setFailed(true)
    );
    return () => unsubscribe();
  }, []);

  const items = useMemo(() => {
    const published = (live ?? []).filter((item) => item.published);
    return published.length ? published : SEED_ITEMS;
  }, [live]);

  const openCount = items.filter((item) => item.status === "open").length;
  const doneCount = items.length - openCount;

  return (
    <div className="space-y-6">
      <div className="nordic-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-emerald-300">
              <Radio className="h-3 w-3" /> Live board
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              The studio, on the record.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300/90">
              Every premise behind the projects — what I say, what I am doing
              and what I still have to check. Written and kept in English; the
              Swedish and Chinese versions are AI translations, shown when you
              ask for them.
            </p>
          </div>
          <div className="rounded-xl border border-sky-400/20 bg-[#050B14]/80 px-4 py-3 text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Open / done
            </p>
            <p className="font-display text-xl font-bold text-cyan-300">
              {openCount} / {doneCount}
            </p>
          </div>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#050B14]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300"
            style={{
              width: `${
                items.length ? Math.round((doneCount / items.length) * 100) : 0
              }%`,
            }}
          />
        </div>
      </div>

      {failed ? (
        <p className="font-mono text-[11px] text-slate-500">
          Showing the built-in list — the live board could not be reached.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {LANES.map((lane) => {
          const laneItems = items.filter((item) => item.category === lane);
          return (
            <section
              key={lane}
              className="rounded-2xl border border-sky-400/15 bg-[#0B192C]/55 p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300">
                  {lane}
                </h3>
                <span className="font-mono text-[10px] text-slate-500">
                  {laneItems.length}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                {LANE_COPY[lane]}
              </p>

              <ul className="mt-3 space-y-2.5">
                {laneItems.length === 0 ? (
                  <li className="rounded-lg border border-dashed border-sky-400/15 px-3 py-4 text-center font-mono text-[10px] text-slate-500">
                    Nothing here right now.
                  </li>
                ) : null}
                {laneItems.map((item) => {
                  const isDone = item.status === "done";
                  const active = shown[item.id];
                  const translated = active ? item.translations[active] : "";
                  return (
                    <li
                      key={item.id}
                      className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3"
                    >
                      <div className="flex items-start gap-2">
                        {isDone ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/80" />
                        ) : (
                          <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/80" />
                        )}
                        <p
                          className={`text-xs leading-relaxed ${
                            isDone
                              ? "text-slate-500 line-through"
                              : "text-slate-200"
                          }`}
                        >
                          {translated || item.text}
                        </p>
                      </div>
                      {item.translations.sv || item.translations.zh ? (
                        <div className="mt-2 flex items-center gap-1.5 pl-6">
                          <Languages className="h-3 w-3 text-slate-500" />
                          {(["sv", "zh"] as const).map((lang) =>
                            item.translations[lang] ? (
                              <button
                                key={lang}
                                type="button"
                                onClick={() =>
                                  setShown((prev) => ({
                                    ...prev,
                                    [item.id]:
                                      prev[item.id] === lang
                                        ? undefined
                                        : lang,
                                  }))
                                }
                                className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase transition-colors ${
                                  active === lang
                                    ? "border-cyan-300/60 bg-sky-500/25 text-white"
                                    : "border-sky-400/20 text-slate-400 hover:text-white"
                                }`}
                              >
                                {lang === "sv" ? "SV" : "中文"}
                              </button>
                            ) : null
                          )}
                          <span className="font-mono text-[9px] text-slate-600">
                            AI translation · EN original
                          </span>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* CTA — always the last thing on the public board */}
      <div className="rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-[#0B192C] via-[#0A1424] to-[#050B14] p-5 sm:p-7">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-bold text-white sm:text-xl">
              Start your own to:do manager
            </h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300/90">
              Same board, your lists. Tasks, due dates, habits with streaks,
              and a team you can invite by email — free, on your own Firebase
              account, private to you and the people you invite.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartOwn}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 text-sm font-semibold text-white shadow-ice-sm transition-all hover:shadow-ice-md"
          >
            <ListChecks className="h-4 w-4" />
            Start your own
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
