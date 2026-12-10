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
  type FeedbackSubmissionInput,
} from "@/lib/firebase";
import {
  BUDGET_RANGES,
  DEFAULT_BUDGET_RANGE,
  DEFAULT_TIMELINE,
  SERVICE_CATEGORIES,
  TIMELINES,
  type ServiceCategory,
} from "@/data/inquiry";
import { INQUIRE_COPY } from "@/i18n/inquire";
import type { Locale } from "@/i18n/locales";
import { SectionEyebrow } from "@/components/ui/RunicDecor";
import { TermsCard } from "@/components/shared/TermsCard";
import { trackLead } from "@/lib/analytics";

const FEEDBACK_CATEGORIES: FeedbackSubmissionInput["category"][] = [
  "UX",
  "Performance",
  "General",
];

export function InquireView({ locale }: { locale: Locale }) {
  const copy = INQUIRE_COPY[locale];

  const [mode, setMode] = useState<"inquiry" | "feedback">("inquiry");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<{
    type: "inquiry" | "feedback";
    referenceId: string;
  } | null>(null);

  // Inquiry state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [serviceCategory, setServiceCategory] =
    useState<ServiceCategory>("AI Solutions");
  const [budgetRange, setBudgetRange] = useState(DEFAULT_BUDGET_RANGE);
  const [timeline, setTimeline] = useState(DEFAULT_TIMELINE);
  const [details, setDetails] = useState("");
  const [consent, setConsent] = useState(false);

  // Rebuild brief state (folded into `details` on submit)
  const [rebuildUrl, setRebuildUrl] = useState("");
  const [rebuildPlatform, setRebuildPlatform] = useState("");
  const [rebuildGoal, setRebuildGoal] = useState("");

  // Feedback state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [projectRef, setProjectRef] = useState("");
  const [feedbackCategory, setFeedbackCategory] =
    useState<FeedbackSubmissionInput["category"]>("UX");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const isRebuild = serviceCategory === "Website Rebuild";

  function composeDetails(): string {
    if (!isRebuild) return details.trim();
    const extra = [
      rebuildUrl.trim() ? `${copy.rebuild.urlLabel}: ${rebuildUrl.trim()}` : "",
      rebuildPlatform.trim()
        ? `${copy.rebuild.platformLabel}: ${rebuildPlatform.trim()}`
        : "",
      rebuildGoal.trim()
        ? `${copy.rebuild.goalLabel}: ${rebuildGoal.trim()}`
        : "",
    ].filter(Boolean);
    if (!extra.length) return details.trim();
    return `${details.trim()}\n\n— ${copy.rebuild.title} —\n${extra.join("\n")}`.trim();
  }

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    // Localised validation — the browser's built-in messages are English-only.
    if (name.trim().length < 2) return setErrorMsg(copy.inquiry.errors.name);
    if (!email.includes("@")) return setErrorMsg(copy.inquiry.errors.email);
    if (details.trim().length < 10) {
      return setErrorMsg(copy.inquiry.errors.details);
    }
    if (!consent) return setErrorMsg(copy.inquiry.errors.consent);

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        serviceCategory,
        budgetRange,
        timeline,
        details: composeDetails(),
        consent: true,
        locale,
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
        throw new Error(copy.inquiry.errors.generic);
      }

      const refId =
        fsResult.status === "fulfilled"
          ? fsResult.value.slice(0, 8).toUpperCase()
          : apiResponse.status === "fulfilled"
          ? String(apiResponse.value.item?.id || "NORDIC").toUpperCase()
          : "HIT-2026";

      setConfirmation({ type: "inquiry", referenceId: refId });
      void trackLead("inquiry", {
        service_category: serviceCategory,
        budget_range: budgetRange,
        timeline,
        locale,
      });
      setName("");
      setEmail("");
      setDetails("");
      setRebuildUrl("");
      setRebuildPlatform("");
      setRebuildGoal("");
      setConsent(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : copy.inquiry.errors.generic
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (feedbackMessage.trim().length < 3) {
      return setErrorMsg(copy.feedback.errors.message);
    }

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
        throw new Error(copy.feedback.errors.generic);
      }

      const refId =
        fsResult.status === "fulfilled"
          ? fsResult.value.slice(0, 8).toUpperCase()
          : "FB-2026";

      setConfirmation({ type: "feedback", referenceId: refId });
      void trackLead("feedback", { rating, locale });
      setProjectRef("");
      setFeedbackMessage("");
      setRating(5);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : copy.feedback.errors.generic
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 min-h-[48px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none";
  const labelClass =
    "block font-mono text-xs uppercase tracking-wider text-sky-300";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-4 text-center">
        <div className="flex justify-center">
          <SectionEyebrow
            tag={copy.eyebrowTag}
            code={copy.eyebrowCode}
          />
        </div>
        <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
          <span className="block">{copy.headingLine1}</span>
          <span className="mt-1.5 block font-mono text-xs font-normal uppercase tracking-[0.35em] text-cyan-300 sm:text-sm">
            {copy.headingOr}
          </span>
          <span className="block">{copy.headingLine2}</span>
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
          {copy.intro}
        </p>
        {copy.translationNotice ? (
          <p className="mx-auto max-w-xl font-mono text-[11px] leading-relaxed text-slate-500">
            {copy.translationNotice}
          </p>
        ) : null}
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
          <span className="relative z-10">{copy.modeInquiry}</span>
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
          <span className="relative z-10">{copy.modeFeedback}</span>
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
                {confirmation.type === "inquiry"
                  ? copy.inquiry.referenceLabel
                  : copy.feedback.footerNote}{" "}
                #{confirmation.referenceId}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                {confirmation.type === "inquiry"
                  ? copy.inquiry.successTitle
                  : copy.feedback.successTitle}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                {confirmation.type === "inquiry"
                  ? copy.inquiry.successBody
                  : copy.feedback.successBody}
              </p>

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="min-h-[46px] rounded-xl border border-sky-400/30 bg-[#050B14] px-6 py-2.5 font-mono text-xs text-sky-200 hover:border-cyan-300 hover:text-white"
                >
                  {copy.inquiry.newSubmission}
                </button>
                <Link
                  href="/portfolio"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-sky-500/25 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  <span>{copy.inquiry.explorePortfolio}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          ) : mode === "inquiry" ? (
            <motion.form
              key="inquiry-form"
              noValidate
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleInquirySubmit}
              className="nordic-card space-y-6 p-6 sm:p-8"
            >
              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
                >
                  {errorMsg}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className={labelClass}>
                    {copy.inquiry.nameLabel}
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={copy.inquiry.namePlaceholder}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="inq-email" className={labelClass}>
                    {copy.inquiry.emailLabel}
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.inquiry.emailPlaceholder}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Service Category Pills */}
              <div>
                <span className={labelClass}>{copy.inquiry.serviceLabel}</span>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const selected = serviceCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setServiceCategory(cat)}
                        aria-pressed={selected}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                          selected
                            ? "border-cyan-300 bg-sky-500/25 text-white shadow-ice-sm"
                            : "border-sky-400/20 bg-[#050B14]/80 text-slate-300 hover:border-sky-400/40"
                        }`}
                      >
                        {copy.categories[cat] ?? cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rebuild brief — three optional questions, no extra page */}
              <AnimatePresence initial={false}>
                {isRebuild ? (
                  <motion.div
                    key="rebuild-fields"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-4 rounded-xl border border-[#F2A900]/30 bg-[#0B192C]/70 p-4">
                      <div>
                        <p className="font-display text-sm font-bold text-white">
                          {copy.rebuild.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300/90">
                          {copy.rebuild.body}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rebuild-url" className={labelClass}>
                            {copy.rebuild.urlLabel}
                          </label>
                          <input
                            id="rebuild-url"
                            type="url"
                            maxLength={300}
                            value={rebuildUrl}
                            onChange={(e) => setRebuildUrl(e.target.value)}
                            placeholder={copy.rebuild.urlPlaceholder}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="rebuild-platform"
                            className={labelClass}
                          >
                            {copy.rebuild.platformLabel}
                          </label>
                          <input
                            id="rebuild-platform"
                            type="text"
                            maxLength={120}
                            value={rebuildPlatform}
                            onChange={(e) => setRebuildPlatform(e.target.value)}
                            placeholder={copy.rebuild.platformPlaceholder}
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="rebuild-goal" className={labelClass}>
                          {copy.rebuild.goalLabel}
                        </label>
                        <input
                          id="rebuild-goal"
                          type="text"
                          maxLength={200}
                          value={rebuildGoal}
                          onChange={(e) => setRebuildGoal(e.target.value)}
                          placeholder={copy.rebuild.goalPlaceholder}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* Budget & Timeline */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-budget" className={labelClass}>
                    {copy.inquiry.budgetLabel}
                  </label>
                  <select
                    id="inq-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className={inputClass}
                  >
                    {BUDGET_RANGES.map((b) => (
                      <option key={b} value={b}>
                        {copy.budgets[b] ?? b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-timeline" className={labelClass}>
                    {copy.inquiry.timelineLabel}
                  </label>
                  <select
                    id="inq-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className={inputClass}
                  >
                    {TIMELINES.map((t) => (
                      <option key={t} value={t}>
                        {copy.timelines[t] ?? t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="inq-details" className={labelClass}>
                  {copy.inquiry.detailsLabel}
                </label>
                <textarea
                  id="inq-details"
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={5}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={copy.inquiry.detailsPlaceholder}
                  className="mt-2 w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                />
              </div>

              {/* Consent — required before anything is stored */}
              <div className="rounded-xl border border-sky-400/20 bg-[#050B14]/70 p-4">
                <label
                  htmlFor="inq-consent"
                  className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-300"
                >
                  <input
                    id="inq-consent"
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-sky-400/40 bg-[#050B14] accent-cyan-300"
                  />
                  <span>
                    {copy.inquiry.consentBefore}
                    <Link
                      href="/privacy"
                      className="text-cyan-300 underline decoration-cyan-300/40 underline-offset-2 hover:text-white"
                    >
                      {copy.inquiry.consentLink}
                    </Link>
                    {copy.inquiry.consentAfter}
                  </span>
                </label>
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
                <span className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                  {copy.inquiry.footerNote}
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-7 py-3 text-sm font-semibold text-white shadow-ice-md transition-all hover:shadow-ice-lg disabled:opacity-50 sm:w-auto"
                >
                  <Send className="h-4 w-4 text-cyan-200" />
                  <span>
                    {submitting ? copy.inquiry.submitting : copy.inquiry.submit}
                  </span>
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="feedback-form"
              noValidate
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleFeedbackSubmit}
              className="nordic-card space-y-6 p-6 sm:p-8"
            >
              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
                >
                  {errorMsg}
                </div>
              ) : null}

              {/* Interactive 5-Star Rating */}
              <div>
                <span className={labelClass}>
                  {copy.feedback.ratingLabel}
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
                        aria-label={copy.feedback.ratingAria.replace(
                          "{star}",
                          String(star)
                        )}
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
                  <label htmlFor="fb-project" className={labelClass}>
                    {copy.feedback.projectLabel}
                  </label>
                  <input
                    id="fb-project"
                    type="text"
                    maxLength={160}
                    value={projectRef}
                    onChange={(e) => setProjectRef(e.target.value)}
                    placeholder={copy.feedback.projectPlaceholder}
                    className={inputClass}
                  />
                </div>

                <div>
                  <span className={labelClass}>
                    {copy.feedback.categoryLabel}
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFeedbackCategory(cat)}
                        aria-pressed={feedbackCategory === cat}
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
                <label htmlFor="fb-message" className={labelClass}>
                  {copy.feedback.messageLabel}
                </label>
                <textarea
                  id="fb-message"
                  required
                  minLength={3}
                  maxLength={3000}
                  rows={4}
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder={copy.feedback.messagePlaceholder}
                  className="mt-2 w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
                />
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
                <span className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  {copy.feedback.footerNote}
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-7 py-3 text-sm font-semibold text-white shadow-ice-md transition-all hover:shadow-ice-lg disabled:opacity-50 sm:w-auto"
                >
                  <Send className="h-4 w-4 text-cyan-200" />
                  <span>
                    {submitting ? copy.feedback.submitting : copy.feedback.submit}
                  </span>
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-10">
        <TermsCard locale={locale} />
      </div>

      {/* Sourcing & manufacturing — the network behind the studio */}
      <section className="nordic-card mt-10 border-[#F2A900]/30 bg-gradient-to-br from-[#0B192C]/90 via-[#0A1424]/90 to-[#050B14] p-6 sm:p-8">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F2C24A]">
          {copy.sourcing.eyebrow}
        </span>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
          {copy.sourcing.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300/90">
          {copy.sourcing.body}
        </p>
        <a
          href="mailto:hello@hatake.it?subject=Sourcing%20enquiry"
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F2A900]/40 bg-[#F2A900]/10 px-4 py-2 font-mono text-xs text-[#F7DA8A] transition-colors hover:border-[#F2C24A] hover:text-white"
        >
          {copy.sourcing.mailLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </section>

      {locale !== "en" ? (
        <p className="mt-6 text-center font-mono text-[11px] text-slate-500">
          <Link
            href="/inquire"
            className="underline decoration-slate-600 underline-offset-2 hover:text-cyan-300"
          >
            English original
          </Link>
        </p>
      ) : null}
    </div>
  );
}
