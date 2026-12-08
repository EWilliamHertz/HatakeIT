"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  CheckSquare,
  Square,
  Copy,
  Check,
  Terminal,
  Sparkles,
  HelpCircle,
  Euro,
  Layers,
} from "lucide-react";
import { AI_SOLUTIONS_DATA } from "@/data/ai-solutions";
import {
  loadAcademyProgressFromFirestore,
  saveAcademyProgressToFirestore,
} from "@/lib/firebase";

const STORAGE_KEY = "hatake_it_academy_mastery_v1";

export function AcademyTab({ firebaseUid }: { firebaseUid: string | null }) {
  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    AI_SOLUTIONS_DATA[0].id
  );
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string>("");

  // Load saved progress from localStorage + Cloud Firestore
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCompletedSteps(parsed);
      }
    } catch {
      // Ignore storage parse error
    }

    if (firebaseUid) {
      loadAcademyProgressFromFirestore(firebaseUid).then((remote) => {
        if (remote && remote.length > 0) {
          setCompletedSteps((prev) => {
            const merged = Array.from(new Set([...prev, ...remote]));
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch {
              // Ignore
            }
            return merged;
          });
        }
      });
    }
  }, [firebaseUid]);

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) => {
      const next = prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId];

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (firebaseUid) {
        saveAcademyProgressToFirestore(firebaseUid, next);
      }
      return next;
    });
  };

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const totalCheckpoints = AI_SOLUTIONS_DATA.reduce(
    (acc, m) => acc + m.academy.masteryChecklist.length,
    0
  );
  const overallPercent = Math.round(
    (completedSteps.length / Math.max(1, totalCheckpoints)) * 100
  );

  const activeModule =
    AI_SOLUTIONS_DATA.find((m) => m.id === selectedModuleId) ||
    AI_SOLUTIONS_DATA[0];

  const moduleCompletedCount = activeModule.academy.masteryChecklist.filter((c) =>
    completedSteps.includes(c.id)
  ).length;

  return (
    <div className="space-y-6">
      {/* Overall Academy Mastery Header */}
      <div className="nordic-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
              Internal Engineering Playbooks // 6 Core AI Modules
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              Hatake IT — AI Methods Delivery Academy
            </h2>
          </div>
          <div className="rounded-xl border border-cyan-300/35 bg-[#050B14] px-4 py-2.5 text-right">
            <p className="font-mono text-xs text-cyan-300">
              Mastery: {completedSteps.length} / {totalCheckpoints} Checkpoints (
              {overallPercent}%)
            </p>
            <div className="mt-1.5 h-2 w-44 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Module Selector Tabs */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {AI_SOLUTIONS_DATA.map((mod) => {
            const done = mod.academy.masteryChecklist.filter((c) =>
              completedSteps.includes(c.id)
            ).length;
            const total = mod.academy.masteryChecklist.length;
            const selected = mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModuleId(mod.id)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                  selected
                    ? "border-cyan-300 bg-sky-500/20 text-white shadow-ice-sm"
                    : "border-sky-400/15 bg-[#050B14]/75 text-slate-300 hover:border-sky-400/35"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="font-mono text-[10px] text-cyan-300">
                    MODULE {mod.number}
                  </p>
                  <p className="truncate font-display text-sm font-bold">
                    {mod.shortTitle}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-[11px] ${
                    done === total
                      ? "border border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                      : "border border-sky-400/20 bg-[#0B192C] text-sky-200"
                  }`}
                >
                  {done}/{total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Training Module Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Curriculum Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Plain-English Concept & Under-the-Hood Breakdown */}
          <section className="nordic-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-cyan-300">
              <BookOpen className="h-4 w-4" />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider">
                1. Plain-English Concept &amp; Under-the-Hood Architecture
              </h3>
            </div>
            <h4 className="font-display text-xl font-bold text-white">
              {activeModule.title}
            </h4>
            <p className="text-sm leading-relaxed text-slate-200">
              {activeModule.academy.plainEnglishConcept}
            </p>

            <div className="rounded-xl border border-sky-400/20 bg-[#050B14]/85 p-4 space-y-2.5">
              <p className="flex items-center gap-2 font-mono text-xs text-sky-300">
                <Layers className="h-3.5 w-3.5 text-cyan-300" />
                Runtime Execution Flow:
              </p>
              <ol className="space-y-2">
                {activeModule.academy.underTheHoodFlow.map((flow, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300"
                  >
                    <span className="mt-0.5 rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                      0{i + 1}
                    </span>
                    <span>{flow}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* 2. Step-by-Step Build Playbook */}
          <section className="nordic-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-cyan-300">
              <Terminal className="h-4 w-4" />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider">
                2. Step-by-Step Client Delivery Playbook
              </h3>
            </div>

            <div className="space-y-3.5">
              {activeModule.academy.playbook.map((step) => (
                <div
                  key={step.stepNumber}
                  className="rounded-xl border border-sky-400/20 bg-[#050B14]/80 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-white">
                      Step {step.stepNumber}: {step.title}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {step.tools.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-cyan-400/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {step.detail}
                  </p>
                  {step.commandOrPackage ? (
                    <div className="mt-2.5 rounded-lg border border-sky-400/15 bg-[#0B192C]/90 px-3 py-2 font-mono text-[11px] text-sky-200 overflow-x-auto">
                      $ {step.commandOrPackage}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          {/* 3. Copy-Paste Starter Code & System Prompt */}
          <section className="nordic-card p-6 space-y-5">
            <div className="flex items-center gap-2 text-cyan-300">
              <Sparkles className="h-4 w-4" />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider">
                3. Copy-Paste Starter Code &amp; Production System Prompt
              </h3>
            </div>

            {/* Starter Code Block */}
            <div className="overflow-hidden rounded-xl border border-sky-400/25 bg-[#050B14]">
              <div className="flex items-center justify-between border-b border-sky-400/15 bg-[#0B192C]/80 px-4 py-2.5">
                <span className="font-mono text-xs text-sky-200">
                  {activeModule.academy.starterCodeFilename}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      `code-${activeModule.id}`,
                      activeModule.academy.starterCode
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14] px-2.5 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-300"
                >
                  {copiedKey === `code-${activeModule.id}` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                <code>{activeModule.academy.starterCode}</code>
              </pre>
            </div>

            {/* System Prompt Block */}
            <div className="overflow-hidden rounded-xl border border-cyan-300/25 bg-[#050B14]">
              <div className="flex items-center justify-between border-b border-sky-400/15 bg-[#0B192C]/80 px-4 py-2.5">
                <span className="font-mono text-xs text-cyan-300">
                  {activeModule.academy.systemPromptTitle}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      `prompt-${activeModule.id}`,
                      activeModule.academy.systemPrompt
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14] px-2.5 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-300"
                >
                  {copiedKey === `prompt-${activeModule.id}` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-sky-100/90">
                {activeModule.academy.systemPrompt}
              </pre>
            </div>
          </section>
        </div>

        {/* Right Sidebar: Interactive Mastery Checkboxes + Scoping & Pricing Cheat Sheet */}
        <div className="space-y-6 lg:col-span-4">
          {/* Interactive Progress Checkboxes */}
          <section className="nordic-card border-cyan-300/40 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Mastery Checkpoints
              </h3>
              <span className="font-mono text-xs text-emerald-300">
                {moduleCompletedCount}/
                {activeModule.academy.masteryChecklist.length} Done
              </span>
            </div>

            <div className="space-y-2.5">
              {activeModule.academy.masteryChecklist.map((item) => {
                const checked = completedSteps.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleStep(item.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-xs transition-all ${
                      checked
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                        : "border-sky-400/15 bg-[#050B14]/80 text-slate-300 hover:border-sky-400/35"
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    )}
                    <span className="leading-relaxed">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="font-mono text-[10px] text-slate-400">
              Auto-saved to localStorage{" "}
              {firebaseUid ? "& Cloud Firestore" : ""}
            </p>
          </section>

          {/* Client Discovery & Scoping Questions */}
          <section className="nordic-card p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sky-300">
              <HelpCircle className="h-4 w-4 text-cyan-300" />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider">
                Client Scoping Questions
              </h3>
            </div>
            <ul className="space-y-2.5">
              {activeModule.academy.scopingQuestions.map((q, idx) => (
                <li
                  key={idx}
                  className="rounded-xl border border-sky-400/15 bg-[#050B14]/75 p-3 text-xs leading-relaxed text-slate-200"
                >
                  <span className="font-mono text-cyan-300 mr-1.5">
                    Q{idx + 1}.
                  </span>
                  {q}
                </li>
              ))}
            </ul>
          </section>

          {/* Pricing & Effort Cheat Sheet */}
          <section className="nordic-card p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sky-300">
              <Euro className="h-4 w-4 text-cyan-300" />
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider">
                Pricing &amp; Effort Cheat Sheet
              </h3>
            </div>
            <div className="space-y-3">
              {activeModule.academy.pricingCheatSheet.map((tier) => (
                <div
                  key={tier.tier}
                  className="rounded-xl border border-sky-400/20 bg-[#050B14]/85 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-white">
                      {tier.tier}
                    </p>
                    <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                      {tier.suggestedInvestment}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] text-cyan-300">
                    <span>⏱ {tier.timeline}</span>
                    <span>•</span>
                    <span>{tier.effortHours}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {tier.deliverables}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
