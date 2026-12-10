"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { onAuthStateChanged, type User } from "firebase/auth";
import { motion } from "framer-motion";
import {
  Lock,
  LogOut,
  GraduationCap,
  Inbox,
  FolderKanban,
  ShoppingBag,
  ShieldCheck,
  KeyRound,
  Mail,
  Calculator,
  ClipboardList,
  Tag,
} from "lucide-react";
import {
  auth,
  loginWithEmailPassword,
  registerWithEmailPassword,
  loginWithGooglePopup,
  logoutAdmin,
  ensurePrimaryAdminClaim,
} from "@/lib/firebase";
import { AcademyTab } from "@/components/admin/AcademyTab";
import { InboxTab } from "@/components/admin/InboxTab";
import { PortfolioCmsTab } from "@/components/admin/PortfolioCmsTab";
import { StoreCmsTab } from "@/components/admin/StoreCmsTab";
import { CrmTab } from "@/components/admin/CrmTab";
import { TodoTab } from "@/components/admin/TodoTab";
import { PricingPlansTab } from "@/components/admin/PricingPlansTab";
import { SectionEyebrow } from "@/components/ui/RunicDecor";

type AdminTabId =
  | "store"
  | "pricing"
  | "crm"
  | "todo"
  | "academy"
  | "inbox"
  | "portfolio";
const ADMIN_TAB_IDS: AdminTabId[] = [
  "store",
  "pricing",
  "crm",
  "todo",
  "academy",
  "inbox",
  "portfolio",
];

export default function AdminPage() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [envAdminSession, setEnvAdminSession] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTabId>("store");

  // Login Form State (Default to .env Admin Password tab for instant access, alongside Google & Email/Password)
  const [authMode, setAuthMode] = useState<"devkey" | "signin" | "register">(
    "devkey"
  );
  const [email, setEmail] = useState("admin@hatake.it");
  const [password, setPassword] = useState("");
  const [devAccessKey, setDevAccessKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") as AdminTabId | null;
    if (tabParam && ADMIN_TAB_IDS.includes(tabParam)) {
      setActiveTab(tabParam);
    }

    const savedEnv = window.sessionStorage.getItem("hatake_it_dev_admin");
    if (savedEnv) setEnvAdminSession(savedEnv);

    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await ensurePrimaryAdminClaim(user.uid);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      if (authMode === "register") {
        await registerWithEmailPassword(email.trim(), password);
      } else {
        await loginWithEmailPassword(email.trim(), password);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
        setErrorMsg(
          "Invalid Firebase email or password. Use the '.env Key' tab for your configured .env Admin password, or sign in with Google."
        );
      } else if (code === "auth/email-already-in-use") {
        setErrorMsg("Email already registered. Switch to 'Email Sign-In'.");
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Authentication error."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMsg("");
    setSubmitting(true);
    try {
      await loginWithGooglePopup();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/unauthorized-domain") {
        setErrorMsg(
          "Domain not yet listed in Firebase Console > Authentication > Settings > Authorized domains."
        );
      } else if (code !== "auth/popup-closed-by-user") {
        setErrorMsg(
          err instanceof Error ? err.message : "Google Sign-In failed."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEnvKeySubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, accessKey: devAccessKey }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Invalid Admin .env password.");
      }
      window.sessionStorage.setItem("hatake_it_dev_admin", json.adminEmail);
      setEnvAdminSession(json.adminEmail);
      setDevAccessKey("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Admin verification failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    window.sessionStorage.removeItem("hatake_it_dev_admin");
    setEnvAdminSession(null);
    await fetch("/api/admin/verify", { method: "DELETE" }).catch(() => {});
    if (firebaseUser) {
      await logoutAdmin();
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[65dvh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-sky-400/25 bg-[#0B192C]/80 px-6 py-4 font-mono text-xs text-cyan-300">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 animate-ping" />
          Verifying Hatake IT Admin Session...
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(firebaseUser || envAdminSession);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
        <div className="nordic-card border-cyan-300/35 p-6 shadow-ice-md sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-cyan-300/40 bg-[#050B14] shadow-ice-sm">
              <Image
                src="/images/hatake-it-mark-2026.png"
                alt="Hatake IT shield emblem"
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                Hatake IT • Protected Console
              </span>
              <h1 className="mt-1 font-display text-2xl font-bold metallic-heading">
                Store, Academy &amp; Studio Admin
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Manage SEK Store Products, AI Methods Academy, Client Inbox &amp;
                Vercel Portfolio
              </p>
            </div>
          </div>

          {errorMsg ? (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
              {errorMsg}
            </div>
          ) : null}

          {/* Auth Mode Switcher */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-sky-400/15 bg-[#050B14]/80 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("devkey");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2 font-mono text-[10px] transition-all ${
                authMode === "devkey"
                  ? "border border-cyan-300/40 bg-sky-500/25 text-white"
                  : "text-slate-400"
              }`}
            >
              Admin .env Key
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2 font-mono text-[10px] transition-all ${
                authMode === "signin"
                  ? "border border-cyan-300/40 bg-sky-500/25 text-white"
                  : "text-slate-400"
              }`}
            >
              Email Sign-In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2 font-mono text-[10px] transition-all ${
                authMode === "register"
                  ? "border border-cyan-300/40 bg-sky-500/25 text-white"
                  : "text-slate-400"
              }`}
            >
              Create Admin
            </button>
          </div>

          {authMode === "devkey" ? (
            <form onSubmit={handleEnvKeySubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-sky-300">
                  Admin Password (.env ADMIN_PASSWORD)
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300" />
                  <input
                    type="password"
                    required
                    value={devAccessKey}
                    onChange={(e) => setDevAccessKey(e.target.value)}
                    placeholder="Enter .env Admin Password"
                    className="min-h-[48px] w-full rounded-xl border border-cyan-300/40 bg-[#050B14] pl-10 pr-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-ice-sm hover:shadow-ice-md disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4 text-cyan-200" />
                <span>
                  {submitting ? "Verifying..." : "Unlock Admin & SEK Store CMS"}
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-sky-300">
                  Firebase Admin Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@hatake.it"
                    className="min-h-[46px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] pl-10 pr-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-sky-300">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[46px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] pl-10 pr-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-[#050B14] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-cyan-200 transition-all hover:border-cyan-300 hover:text-white disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4 text-cyan-300" />
                <span>
                  {submitting
                    ? "Authenticating..."
                    : authMode === "register"
                    ? "Register Firebase Admin"
                    : "Sign In with Email / Password"}
                </span>
              </button>
            </form>
          )}

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-sky-400/15" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              or firebase oauth
            </span>
            <div className="h-px flex-1 bg-sky-400/15" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-3 rounded-xl border border-sky-400/30 bg-[#050B14]/90 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-all hover:border-cyan-300 hover:text-white disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#38BDF8"
                d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.38-1.56 4.05-5.27 4.05-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 3.8 14.69 2.9 12.17 2.9 6.98 2.9 2.77 7.11 2.77 12.2s4.21 9.3 9.4 9.3c5.43 0 9.03-3.81 9.03-9.18 0-.62-.07-1.09-.15-1.22Z"
              />
            </svg>
            <span>Continue with Google Sign-In (hatakeit)</span>
          </button>
        </div>
      </div>
    );
  }

  const ADMIN_TABS: {
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "store", label: "Store Manager (SEK)", icon: ShoppingBag },
    { id: "pricing", label: "Hours & Rates", icon: Tag },
    { id: "crm", label: "CRM & Inventory", icon: Calculator },
    { id: "todo", label: "Studio Board", icon: ClipboardList },
    { id: "academy", label: "AI Methods Academy", icon: GraduationCap },
    { id: "inbox", label: "Inquiries & Feedback", icon: Inbox },
    { id: "portfolio", label: "Portfolio CMS", icon: FolderKanban },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 space-y-8">
      {/* Top Admin Command Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-sky-400/15 pb-6 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <SectionEyebrow
            tag="Hatake IT Internal Command"
            code={
              firebaseUser
                ? "FIREBASE AUTH + FIRESTORE LIVE"
                : "VERIFIED .ENV ADMIN SESSION"
            }
          />
          <h1 className="font-display text-2xl font-bold sm:text-4xl metallic-heading">
            Store Manager, AI Academy &amp; Studio CMS
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-sky-400/20 bg-[#0B192C]/80 px-3.5 py-2 font-mono text-xs text-slate-300">
            Admin:{" "}
            <span className="text-cyan-300">
              {firebaseUser ? "Hatake IT Firebase Auth" : envAdminSession}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 py-2 font-mono text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-sky-400/20 bg-[#0B192C]/70 p-1.5 sm:grid-cols-3 lg:grid-cols-7">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                active ? "text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="admin-active-tab"
                  className="absolute inset-0 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 shadow-ice-sm"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                />
              ) : null}
              <Icon className="relative z-10 h-4 w-4 text-cyan-300" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Views */}
      {activeTab === "store" ? (
        <StoreCmsTab firebaseUid={firebaseUser?.uid ?? null} />
      ) : activeTab === "pricing" ? (
        <PricingPlansTab />
      ) : activeTab === "crm" ? (
        <CrmTab firebaseUid={firebaseUser?.uid ?? null} />
      ) : activeTab === "todo" ? (
        <TodoTab isFirebaseAuthed={Boolean(firebaseUser)} />
      ) : activeTab === "academy" ? (
        <AcademyTab firebaseUid={firebaseUser?.uid ?? null} />
      ) : activeTab === "inbox" ? (
        <InboxTab isFirebaseAuthed={Boolean(firebaseUser)} />
      ) : (
        <PortfolioCmsTab isFirebaseAuthed={Boolean(firebaseUser)} />
      )}
    </div>
  );
}
