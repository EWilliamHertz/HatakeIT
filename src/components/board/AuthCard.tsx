"use client";

import React, { useState } from "react";
import { Loader2, Lock, LogIn, Mail, ShieldCheck } from "lucide-react";
import {
  registerPublicWithEmail,
  signInPublicWithEmail,
  signInPublicWithGoogle,
} from "@/lib/firebase";

export function AuthCard() {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function explain(code: string): string {
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "That email and password do not match an account. Create one below if this is your first visit.";
      case "auth/email-already-in-use":
        return "That email already has an account — switch to sign in.";
      case "auth/weak-password":
        return "Use at least 6 characters for the password.";
      case "auth/invalid-email":
        return "That email address is not valid.";
      case "auth/operation-not-allowed":
        return "Email/password sign-in is not enabled for this Firebase project yet. Enable it in Firebase console → Authentication → Sign-in method.";
      case "auth/unauthorized-domain":
        return "This domain is not authorised in Firebase Authentication → Settings → Authorized domains.";
      case "auth/popup-closed-by-user":
        return "The Google window was closed before finishing.";
      default:
        return "Sign-in failed. Try again, or use the other method.";
    }
  }

  async function handleGoogle() {
    setError("");
    setBusy(true);
    try {
      await signInPublicWithGoogle();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code !== "auth/popup-closed-by-user") setError(explain(code));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "register") {
        await registerPublicWithEmail(email, password);
      } else {
        await signInPublicWithEmail(email, password);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      setError(explain(code));
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "mt-1.5 min-h-[46px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none";

  return (
    <div className="nordic-card space-y-5 p-5 sm:p-7">
      <div className="flex items-center gap-2">
        <Lock className="h-4 w-4 text-cyan-300" />
        <h2 className="font-display text-lg font-bold text-white">
          Your own to:do manager
        </h2>
      </div>
      <p className="text-xs leading-relaxed text-slate-400">
        Sign in to keep private lists: tasks with due dates, habits with
        streaks, and teammates you invite by email. Your lists live in EU
        Firestore and only people on a list can read it.
      </p>

      <div className="grid grid-cols-2 gap-1 rounded-xl border border-sky-400/15 bg-[#050B14]/80 p-1">
        {(["signin", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setError("");
            }}
            className={`min-h-[38px] rounded-lg font-mono text-[10px] uppercase tracking-wider transition-colors ${
              mode === m
                ? "border border-cyan-300/40 bg-sky-500/25 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleGoogle}
        disabled={busy}
        className="flex min-h-[46px] w-full items-center justify-center gap-3 rounded-xl border border-sky-400/30 bg-[#050B14]/90 px-4 text-xs font-semibold text-slate-200 transition-all hover:border-cyan-300 hover:text-white disabled:opacity-50"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#38BDF8"
            d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.38-1.56 4.05-5.27 4.05-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 3.8 14.69 2.9 12.17 2.9 6.98 2.9 2.77 7.11 2.77 12.2s4.21 9.3 9.4 9.3c5.43 0 9.03-3.81 9.03-9.18 0-.62-.07-1.09-.15-1.22Z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-sky-400/15" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
          or email
        </span>
        <div className="h-px flex-1 bg-sky-400/15" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="board-email" className="block font-mono text-xs text-sky-300">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="board-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.se"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="board-password" className="block font-mono text-xs text-sky-300">
            Password
          </label>
          <input
            id="board-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-5 text-sm font-semibold text-white shadow-ice-sm transition-all hover:shadow-ice-md disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {mode === "register" ? "Create my account" : "Sign in"}
        </button>
      </form>

      <p className="flex items-start gap-2 font-mono text-[10px] leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
        Accounts are Firebase Authentication identities. Nothing from your
        private lists appears on the public board.
      </p>
    </div>
  );
}
