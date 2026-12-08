"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Mail, Star, Clock, CheckCircle2, Eye } from "lucide-react";
import {
  subscribeFirestoreCollection,
  updateFirestoreSubmissionStatus,
  type TriageStatus,
} from "@/lib/firebase";
import type { StoredInquiry, StoredFeedback } from "@/lib/server-store";

const STATUS_FILTERS: ("All" | TriageStatus)[] = [
  "All",
  "New",
  "In Review",
  "Completed",
];

export function InboxTab({ isFirebaseAuthed }: { isFirebaseAuthed: boolean }) {
  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [feedbackList, setFeedbackList] = useState<StoredFeedback[]>([]);
  const [statusFilter, setStatusFilter] = useState<"All" | TriageStatus>("All");
  const [streamFilter, setStreamFilter] = useState<
    "all" | "inquiries" | "feedback"
  >("all");

  // Load API records (Neon DB / fallback)
  useEffect(() => {
    Promise.all([
      fetch("/api/inquiries").then((r) => r.json()),
      fetch("/api/feedback").then((r) => r.json()),
    ])
      .then(([inqRes, fbRes]) => {
        if (Array.isArray(inqRes.items)) setInquiries(inqRes.items);
        if (Array.isArray(fbRes.items)) setFeedbackList(fbRes.items);
      })
      .catch(() => {
        // Handled cleanly
      });
  }, []);

  // Live Firestore real-time sync when authenticated via Firebase
  useEffect(() => {
    if (!isFirebaseAuthed) return;

    const unsubInq = subscribeFirestoreCollection<StoredInquiry>(
      "inquiries",
      (fsItems) => {
        setInquiries((prev) => {
          const map = new Map(prev.map((i) => [i.id, i]));
          for (const item of fsItems) map.set(item.id, item);
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      }
    );

    const unsubFb = subscribeFirestoreCollection<StoredFeedback>(
      "feedback",
      (fsItems) => {
        setFeedbackList((prev) => {
          const map = new Map(prev.map((i) => [i.id, i]));
          for (const item of fsItems) map.set(item.id, item);
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      }
    );

    return () => {
      unsubInq();
      unsubFb();
    };
  }, [isFirebaseAuthed]);

  async function handleStatusChange(
    kind: "inquiries" | "feedback",
    id: string,
    status: TriageStatus
  ) {
    if (kind === "inquiries") {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } else {
      setFeedbackList((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    }

    await Promise.allSettled([
      isFirebaseAuthed
        ? updateFirestoreSubmissionStatus(kind, id, status)
        : Promise.resolve(),
      fetch(`/api/${kind}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      }),
    ]);
  }

  const filteredInquiries = useMemo(
    () =>
      inquiries.filter(
        (i) => statusFilter === "All" || i.status === statusFilter
      ),
    [inquiries, statusFilter]
  );

  const filteredFeedback = useMemo(
    () =>
      feedbackList.filter(
        (f) => statusFilter === "All" || f.status === statusFilter
      ),
    [feedbackList, statusFilter]
  );

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="nordic-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 font-mono text-xs transition-all ${
                statusFilter === st
                  ? "border-cyan-300 bg-sky-500/25 text-white"
                  : "border-sky-400/15 bg-[#050B14]/80 text-slate-400 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {(["all", "inquiries", "feedback"] as const).map((stream) => (
            <button
              key={stream}
              type="button"
              onClick={() => setStreamFilter(stream)}
              className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 font-mono text-xs capitalize ${
                streamFilter === stream
                  ? "border-cyan-300/60 bg-[#050B14] text-cyan-300"
                  : "border-sky-400/15 bg-[#0B192C]/50 text-slate-400"
              }`}
            >
              {stream}
            </button>
          ))}
        </div>
      </div>

      {/* Inquiries Stream */}
      {streamFilter !== "feedback" ? (
        <section className="space-y-3.5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Client Project Inquiries ({filteredInquiries.length})
          </h3>
          {filteredInquiries.length === 0 ? (
            <div className="nordic-card p-6 text-sm text-slate-400">
              No project inquiries matching status [{statusFilter}].
            </div>
          ) : (
            filteredInquiries.map((inq) => (
              <div key={inq.id} className="nordic-card p-5 space-y-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-cyan-400/30 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                        {inq.serviceCategory}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {inq.budgetRange} • {inq.timeline}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-lg font-bold text-white">
                      {inq.name}
                    </h4>
                    <a
                      href={`mailto:${inq.email}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300 hover:text-cyan-200"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {inq.email}
                    </a>
                  </div>

                  {/* Status Switcher */}
                  <div className="flex flex-wrap gap-1.5">
                    {(["New", "In Review", "Completed"] as TriageStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            handleStatusChange("inquiries", inq.id, st)
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all ${
                            inq.status === st
                              ? st === "Completed"
                                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                                : st === "In Review"
                                ? "border-amber-300 bg-amber-500/20 text-amber-200"
                                : "border-cyan-300 bg-sky-500/25 text-white"
                              : "border-sky-400/15 bg-[#050B14]/70 text-slate-400 hover:text-white"
                          }`}
                        >
                          {st === "Completed" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : st === "In Review" ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <p className="rounded-xl border border-sky-400/15 bg-[#050B14]/80 p-4 text-sm leading-relaxed text-slate-200">
                  {inq.details}
                </p>
              </div>
            ))
          )}
        </section>
      ) : null}

      {/* Feedback Stream */}
      {streamFilter !== "inquiries" ? (
        <section className="space-y-3.5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Platform Feedback &amp; Telemetry ({filteredFeedback.length})
          </h3>
          {filteredFeedback.length === 0 ? (
            <div className="nordic-card p-6 text-sm text-slate-400">
              No feedback submissions matching status [{statusFilter}].
            </div>
          ) : (
            filteredFeedback.map((fb) => (
              <div key={fb.id} className="nordic-card p-5 space-y-3.5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1 text-cyan-300">
                      {Array.from({ length: fb.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4"
                          fill="currentColor"
                        />
                      ))}
                    </div>
                    <span className="rounded-md border border-sky-400/25 bg-[#050B14] px-2.5 py-0.5 font-mono text-[11px] text-sky-200">
                      {fb.category}
                    </span>
                    {fb.projectRef ? (
                      <span className="font-mono text-xs text-slate-300">
                        Ref: {fb.projectRef}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(["New", "In Review", "Completed"] as TriageStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            handleStatusChange("feedback", fb.id, st)
                          }
                          className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                            fb.status === st
                              ? "border-cyan-300 bg-sky-500/25 text-white"
                              : "border-sky-400/15 bg-[#050B14]/70 text-slate-400"
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <p className="rounded-xl border border-sky-400/15 bg-[#050B14]/80 p-3.5 text-sm text-slate-200">
                  {fb.message}
                </p>
              </div>
            ))
          )}
        </section>
      ) : null}
    </div>
  );
}
