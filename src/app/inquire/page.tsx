"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Star,
  CheckCircle2,
  Sparkles,
  MessageSquareHeart,
  Briefcase,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import {
  createFirestoreInquiry,
  createFirestoreFeedback,
  type InquirySubmissionInput,
  type FeedbackSubmissionInput,
} from "@/lib/firebase";
import { SectionEyebrow } from "@/components/ui/RunicDecor";

const SERVICE_CATEGORIES: InquirySubmissionInput["serviceCategory"][] = [
  "AI Solutions",
  "Full-Stack Web App",
  "3D Experience",
  "Custom Integration",
];

const BUDGET_RANGES = [
  "€4k – €8k (Focused Sprint)",
  "€8k – €18k (Production Platform)",
  "€18k – €35k (Multi-Agent / SaaS)",
  "€35k+ (Enterprise Architecture)",
];

const TIMELINES = [
  "Immediate (2–3 Weeks)",
  "4–6 Weeks",
  "2–3 Months",
  "Strategic / Ongoing",
];

const FEEDBACK_CATEGORIES: FeedbackSubmissionInput["category"][] = [
  "UX",
  "Performance",
  "General",
];

export default function InquirePage() {
  const [mode, setMode] = useState<"inquiry" | "feedback">("inquiry");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<{
    type: "inquiry" | "feedback";
    referenceId: string;
  } | null>(null);

  // Inquiry State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [serviceCategory, setServiceCategory] =
    useState<InquirySubmissionInput["serviceCategory"]>("AI Solutions");
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[1]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [details, setDetails] = useState("");

  // Feedback State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [projectRef, setProjectRef] = useState("");
  const [feedbackCategory, setFeedbackCategory] =
    useState<FeedbackSubmissionInput["category"]>("UX");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const payload: InquirySubmissionInput = {
        name,
        email,
        serviceCategory,
        budgetRange,
        timeline,
        details,
      };

      const [fsResult, apiResponse] = await Promise.allSettled([
        createFirestoreInquiry(payload),
        fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).then(async (r) => {
          const json = await r.json();
          if (!r.ok) throw new Error(json.error || "API validation failed");
          return json;
        }),
      ]);

      if (fsResult.status === "rejected" && apiResponse.status === "rejected") {
        throw new Error(
          apiResponse.reason?.message ||
            "Unable to submit inquiry. Please verify fields and try again."
        );
      }

      const refId =
        fsResult.status === "fulfilled"
          ? fsResult.value.slice(0, 8).toUpperCase()
          : apiResponse.status === "fulfilled"
          ? String(apiResponse.value.item?.id || "NORDIC").toUpperCase()
          : "HIT-2026";

      setConfirmation({ type: "inquiry", referenceId: refId });
      setName("");
      setEmail("");
      setDetails("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to dispatch inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const payload: FeedbackSubmissionInput = {
        rating,
        projectRef,
        category: feedbackCategory,
        message: feedbackMessage,
      };

      const [fsResult, apiResponse] = await Promise.allSettled([
        createFirestoreFeedback(payload),
        fetch("/api/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).then(async (r) => {
          const json = await r.json();
          if (!r.ok) throw new Error(json.error || "Feedback validation error");
          return json;
        }),
      ]);

      if (fsResult.status === "rejected" && apiResponse.status === "rejected") {
        throw new Error(
          apiResponse.reason?.message ||
            "Unable to submit feedback. Please check your message."
        );
      }

      const refId =
        fsResult.status === "fulfilled"
          ? fsResult.value.slice(0, 8).toUpperCase()
          : "FB-2026";

      setConfirmation({ type: "feedback", referenceId: refId });
      setProjectRef("");
      setFeedbackMessage("");
      setRating(5);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-4 text-center">
        <div className="flex justify-center">
          <SectionEyebrow
            tag="Direct Engineering Channel"
            code="FIRESTORE + NEON SYNC"
          />
        </div>
        <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
          <span className="block">Commission a System</span>
          <span className="mt-1.5 block font-mono text-xs font-normal uppercase tracking-[0.35em] text-cyan-300 sm:text-sm">
            or
          </span>
          <span className="block">Share Telemetry.</span>
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
          Every inquiry and feedback transmission goes straight to The Hatake IT
          Engineering Team with encrypted Cloud Firestore &amp; Neon DB
          persistence.
        </p>
      </div>

      {/* Segmented Mode Toggle */}
      <div className="mx-auto mt-8 grid max-w-md grid-cols-2 rounded-2xl border border-sky-400/20 bg-[#0B192C]/80 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            setMode("inquiry");
            setConfirmation(null);
            setErrorMsg("");
          }}
          className={`relative flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
            mode === "inquiry" ? "text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          {mode === "inquiry" ? (
            <motion.span
              layoutId="inquire-segment-pill"
              className="absolute inset-0 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 shadow-ice-sm"
              transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
            />
          ) : null}
          <Briefcase className="relative z-10 h-4 w-4 text-cyan-300" />
          <span className="relative z-10">Start a Project</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("feedback");
            setConfirmation(null);
            setErrorMsg("");
          }}
          className={`relative flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
            mode === "feedback"
              ? "text-white"
              : "text-slate-400 hover:text-white"
          }`}
        >
          {mode === "feedback" ? (
            <motion.span
              layoutId="inquire-segment-pill"
              className="absolute inset-0 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 shadow-ice-sm"
              transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
            />
          ) : null}
          <MessageSquareHeart className="relative z-10 h-4 w-4 text-cyan-300" />
          <span className="relative z-10">Submit Feedback</span>
        </button>
      </div>

      {/* Form or Animated Confirmation Container */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          {confirmation ? (
            <motion.div
              key="confirmation-card"
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="nordic-card border-cyan-300/50 p-8 text-center shadow-ice-md sm:p-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
              >
                <CheckCircle2 className="h-9 w-9" />
              </motion.div>

              <p className="mt-5 font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
                Transmission Verified // Ref #{confirmation.referenceId}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                {confirmation.type === "inquiry"
                  ? "Project Brief Logged with Hatake IT"
                  : "Telemetry & Feedback Recorded"}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                {confirmation.type === "inquiry"
                  ? "The Hatake IT Engineering Team has received your architectural brief in Cloud Firestore & Neon DB and will respond with a technical scoping outline."
                  : "Thank you for helping sharpen Hatake IT's deployed platforms and Nordic UX standards."}
              </p>

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="min-h-[46px] rounded-xl border border-sky-400/30 bg-[#050B14] px-6 py-2.5 font-mono text-xs text-sky-200 hover:border-cyan-300 hover:text-white"
                >
                  New Submission
                </button>
                <Link
                  href="/portfolio"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-sky-500/25 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  <span>Explore Live Portfolio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          ) : mode === "inquiry" ? (
            <motion.form
              key="inquiry-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleInquirySubmit}
              className="nordic-card space-y-6 p-6 sm:p-8"
            >
              {errorMsg ? (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                  {errorMsg}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inq-name"
                    className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                  >
                    Name or Company *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nordic Systems AB"
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inq-email"
                    className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                  >
                    Work Email *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineering@company.com"
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                  />
                </div>
              </div>

              {/* Service Category Pills */}
              <div>
                <span className="block font-mono text-xs uppercase tracking-wider text-sky-300">
                  Service Category *
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const selected = serviceCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setServiceCategory(cat)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                          selected
                            ? "border-cyan-300 bg-sky-500/25 text-white shadow-ice-sm"
                            : "border-sky-400/20 bg-[#050B14]/80 text-slate-300 hover:border-sky-400/40"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Budget & Timeline */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inq-budget"
                    className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                  >
                    Estimated Budget Range
                  </label>
                  <select
                    id="inq-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                  >
                    {BUDGET_RANGES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inq-timeline"
                    className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                  >
                    Target Timeline
                  </label>
                  <select
                    id="inq-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white focus:border-cyan-300 focus:outline-none"
                  >
                    {TIMELINES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="inq-details"
                  className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                >
                  Project Architecture &amp; Goals *
                </label>
                <textarea
                  id="inq-details"
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={5}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe your target platform, AI automation workflows, integrations, or 3D spatial web goals..."
                  className="mt-2 w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                />
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
                <span className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                  Zero-PII-leakage encrypted dispatch
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-7 py-3 text-sm font-semibold text-white shadow-ice-md transition-all hover:shadow-ice-lg disabled:opacity-50 sm:w-auto"
                >
                  <Send className="h-4 w-4 text-cyan-200" />
                  <span>
                    {submitting ? "Transmitting..." : "Dispatch Project Brief"}
                  </span>
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="feedback-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleFeedbackSubmit}
              className="nordic-card space-y-6 p-6 sm:p-8"
            >
              {errorMsg ? (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                  {errorMsg}
                </div>
              ) : null}

              {/* Interactive 5-Star Rating */}
              <div>
                <span className="block font-mono text-xs uppercase tracking-wider text-sky-300">
                  Experience Rating *
                </span>
                <div className="mt-2.5 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || rating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all ${
                          active
                            ? "border-cyan-300/70 bg-sky-500/20 text-cyan-300 shadow-ice-sm"
                            : "border-sky-400/15 bg-[#050B14]/80 text-slate-600"
                        }`}
                      >
                        <Star
                          className="h-5 w-5"
                          fill={active ? "currentColor" : "none"}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 font-mono text-xs text-cyan-200">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fb-project"
                    className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                  >
                    Project / Site Reference (Optional)
                  </label>
                  <input
                    id="fb-project"
                    type="text"
                    maxLength={160}
                    value={projectRef}
                    onChange={(e) => setProjectRef(e.target.value)}
                    placeholder="e.g. www.hatake.eu or GlimmerFall TCG"
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block font-mono text-xs uppercase tracking-wider text-sky-300">
                    Feedback Category *
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFeedbackCategory(cat)}
                        className={`min-h-[48px] rounded-xl border px-3 text-xs font-semibold transition-all ${
                          feedbackCategory === cat
                            ? "border-cyan-300 bg-sky-500/25 text-white"
                            : "border-sky-400/20 bg-[#050B14]/80 text-slate-300"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="fb-message"
                  className="block font-mono text-xs uppercase tracking-wider text-sky-300"
                >
                  Feedback Message *
                </label>
                <textarea
                  id="fb-message"
                  required
                  minLength={3}
                  maxLength={3000}
                  rows={4}
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder="Share UX observations, performance benchmarks, or feature requests..."
                  className="mt-2 w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                />
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
                <span className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  Synced directly to Hatake IT Feedback Inbox
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-7 py-3 text-sm font-semibold text-white shadow-ice-md transition-all hover:shadow-ice-lg disabled:opacity-50 sm:w-auto"
                >
                  <Send className="h-4 w-4 text-cyan-200" />
                  <span>{submitting ? "Submitting..." : "Submit Feedback"}</span>
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
