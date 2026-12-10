"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, type User } from "firebase/auth";
import { LayoutList, LogOut, Radio } from "lucide-react";
import { auth, logoutAdmin } from "@/lib/firebase";
import { AuthCard } from "@/components/board/AuthCard";
import { MyLists } from "@/components/board/MyLists";
import { PublicBoard } from "@/components/board/PublicBoard";
import { SectionEyebrow } from "@/components/ui/RunicDecor";

export function BoardView() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"public" | "mine">("public");
  const authAnchor = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (next) => {
      setUser(next);
      setReady(true);
    });
    return () => unsubscribe();
  }, []);

  function startOwn() {
    if (user) {
      setTab("mine");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      authAnchor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="space-y-4">
        <SectionEyebrow tag="Studio board" code="PUBLIC + PRIVATE LISTS" />
        <h1 className="font-display text-3xl font-bold sm:text-4xl metallic-heading">
          <span className="block">The studio, on the record —</span>
          <span className="mt-1 block text-cyan-200">
            and a task manager you can keep.
          </span>
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
          The public board is the premise behind every project: what I promise,
          what is being built, what still needs checking. Below it is the same
          tool for your own lists — tasks, habits and a team.
        </p>
      </div>

      {ready && user ? (
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid w-full max-w-sm grid-cols-2 gap-1 rounded-xl border border-sky-400/20 bg-[#0B192C]/70 p-1">
            <button
              type="button"
              onClick={() => setTab("public")}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-colors ${
                tab === "public"
                  ? "border border-cyan-300/50 bg-sky-500/25 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Radio className="h-3.5 w-3.5" /> Public board
            </button>
            <button
              type="button"
              onClick={() => setTab("mine")}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-colors ${
                tab === "mine"
                  ? "border border-cyan-300/50 bg-sky-500/25 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" /> My lists
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="truncate font-mono text-[11px] text-slate-400">
              {user.email || user.uid}
            </span>
            <button
              type="button"
              onClick={() => {
                setTab("public");
                void logoutAdmin();
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-400/25 px-3 font-mono text-[10px] uppercase text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
            >
              <LogOut className="h-3 w-3" /> Sign out
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-6">
        {ready && user && tab === "mine" ? (
          <MyLists email={user.email || ""} />
        ) : (
          <div className="space-y-6">
            <PublicBoard onStartOwn={startOwn} />
            {ready && !user ? (
              <div ref={authAnchor} className="scroll-mt-24">
                <AuthCard />
              </div>
            ) : null}
            {ready && user && !user.email ? (
              <p className="rounded-xl border border-[#F2A900]/35 bg-[#F2A900]/10 px-4 py-3 text-xs text-[#F7DA8A]">
                This account has no email address, so it cannot own a list.
                Sign in with Google or email instead.
              </p>
            ) : null}
          </div>
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/10 pt-5">
        <p className="font-mono text-[10px] leading-relaxed text-slate-500">
          Board entries are authored in English; SV/中文 are AI translations
          made with Gemini.
        </p>
        <Link
          href="/"
          className="font-mono text-[10px] uppercase tracking-wider text-slate-400 underline decoration-slate-600 underline-offset-4 hover:text-cyan-300"
        >
          Back to hatake.it
        </Link>
      </div>
    </div>
  );
}
