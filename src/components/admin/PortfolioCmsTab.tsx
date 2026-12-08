"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Eye,
  EyeOff,
  Star,
  ExternalLink,
  Pencil,
  Check,
  ImagePlus,
} from "lucide-react";
import {
  ImageUploadField,
  uploadOrCompressImage,
} from "@/components/admin/ImageUploadField";
import {
  INITIAL_PORTFOLIO_PROJECTS,
  type PortfolioCategory,
  type PortfolioProject,
} from "@/data/portfolio";
import {
  subscribeFirestoreCollection,
  upsertFirestorePortfolioProject,
} from "@/lib/firebase";

const CATEGORIES: PortfolioCategory[] = [
  "E-Commerce",
  "Gaming & 3D",
  "SaaS & Finance",
  "Hospitality & Brands",
];

export function PortfolioCmsTab({
  isFirebaseAuthed,
}: {
  isFirebaseAuthed: boolean;
}) {
  const [projects, setProjects] = useState<PortfolioProject[]>(
    INITIAL_PORTFOLIO_PROJECTS
  );
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  // Form fields for Add / Edit
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<PortfolioCategory>("SaaS & Finance");
  const [summary, setSummary] = useState("");
  const [architecture, setArchitecture] = useState("");
  const [metrics, setMetrics] = useState("");
  const [tagsInput, setTagsInput] = useState("Next.js, Vercel, Firebase");
  const [imageUrl, setImageUrl] = useState("");
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    fetch("/api/portfolio")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.items) && data.items.length > 0) {
          setProjects(data.items);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isFirebaseAuthed) return;
    const unsub = subscribeFirestoreCollection<PortfolioProject>(
      "portfolio",
      (fsItems) => {
        if (!fsItems.length) return;
        setProjects((prev) => {
          const map = new Map(prev.map((p) => [p.slug, p]));
          for (const item of fsItems) {
            map.set(item.slug || item.id, {
              ...item,
              slug: item.slug || item.id,
            });
          }
          return Array.from(map.values());
        });
      }
    );
    return () => unsub();
  }, [isFirebaseAuthed]);

  function loadIntoEditor(project: PortfolioProject) {
    setEditingSlug(project.slug);
    setTitle(project.title);
    setUrl(project.url);
    setCategory(project.category);
    setSummary(project.summary);
    setArchitecture(project.architecture);
    setMetrics(project.metrics);
    setTagsInput(project.tags.join(", "));
    setImageUrl(project.imageUrl || "");
    setFeatured(project.featured);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingSlug(null);
    setTitle("");
    setUrl("");
    setCategory("SaaS & Finance");
    setSummary("");
    setArchitecture("");
    setMetrics("");
    setTagsInput("Next.js, Vercel, Firebase");
    setImageUrl("");
    setFeatured(false);
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusNote("");

    const slug =
      editingSlug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `deployment-${Date.now()}`;

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const existing = projects.find((p) => p.slug === slug);
    const record: PortfolioProject = {
      id: slug,
      slug,
      title: title.trim(),
      category,
      url: url.trim(),
      summary:
        summary.trim() ||
        `${title.trim()} — Production web platform engineered by Hatake IT.`,
      architecture:
        architecture.trim() ||
        "Engineered by The Hatake IT Engineering Team on Next.js, Vercel Edge, and Firebase / Neon DB.",
      metrics: metrics.trim() || "Production Vercel Deployment",
      tags: tags.length ? tags : ["Next.js", "Vercel"],
      imageUrl: imageUrl.trim(),
      featured,
      visible: existing ? existing.visible : true,
    };

    try {
      await Promise.allSettled([
        isFirebaseAuthed
          ? upsertFirestorePortfolioProject(record)
          : Promise.resolve(),
        fetch("/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        }),
      ]);

      setProjects((prev) => {
        const exists = prev.some((p) => p.slug === slug);
        return exists
          ? prev.map((p) => (p.slug === slug ? record : p))
          : [record, ...prev];
      });
      setStatusNote(
        editingSlug
          ? `Updated [${record.title}] across Vercel Resume.`
          : `Added [${record.title}] to Vercel Resume.`
      );
      resetForm();
    } finally {
      setSaving(false);
    }
  }

  async function toggleProperty(
    project: PortfolioProject,
    field: "visible" | "featured"
  ) {
    const updated: PortfolioProject = {
      ...project,
      [field]: !project[field],
    };
    setProjects((prev) =>
      prev.map((p) => (p.slug === project.slug ? updated : p))
    );

    await Promise.allSettled([
      isFirebaseAuthed
        ? upsertFirestorePortfolioProject(updated)
        : Promise.resolve(),
      fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      }),
    ]);
  }

  return (
    <div className="space-y-8">
      {/* Add / Edit Deployment Form */}
      <form onSubmit={saveProject} className="nordic-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
              Vercel Resume CMS // Dynamic Sync
            </span>
            <h3 className="font-display text-xl font-bold text-white">
              {editingSlug
                ? `Editing Deployment: ${editingSlug}`
                : "Add New Vercel Deployment"}
            </h3>
          </div>
          {editingSlug ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 py-1.5 font-mono text-xs text-slate-300"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {statusNote ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-200">
            <Check className="h-4 w-4" />
            {statusNote}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Project Title *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nordic AI Portal"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Live Vercel / Public URL *
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://project.vercel.app"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-sky-300">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PortfolioCategory)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Highlight Metric
            </label>
            <input
              type="text"
              maxLength={140}
              value={metrics}
              onChange={(e) => setMetrics(e.target.value)}
              placeholder="Sub-40ms Edge Streaming TTFB"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Tech Stack Badges (comma-separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Next.js, Vercel, Firebase, Neon DB"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14] px-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
        </div>

        {/* Project Cover Photo Upload */}
        <ImageUploadField
          label="Project Cover Photo (Shown on /portfolio cards & detail drawer)"
          value={imageUrl}
          onChange={setImageUrl}
          folder="portfolio"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Executive Summary *
            </label>
            <textarea
              required
              minLength={10}
              maxLength={500}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise description of what this platform delivers..."
              className="mt-1.5 w-full rounded-xl border border-sky-400/25 bg-[#050B14] p-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Technical Architecture Notes
            </label>
            <textarea
              maxLength={1500}
              rows={3}
              value={architecture}
              onChange={(e) => setArchitecture(e.target.value)}
              placeholder="Engineered by Hatake IT using Next.js App Router, Cloud Firestore..."
              className="mt-1.5 w-full rounded-xl border border-sky-400/25 bg-[#050B14] p-3.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-sky-400/15 pt-4 sm:flex-row sm:items-center">
          <label className="inline-flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-sky-400/30 bg-[#050B14] accent-cyan-400"
            />
            <span>Feature on Home Page Spotlight</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-ice-sm"
          >
            <Plus className="h-4 w-4" />
            <span>
              {saving
                ? "Syncing..."
                : editingSlug
                ? "Save Changes"
                : "Publish to Portfolio"}
            </span>
          </button>
        </div>
      </form>

      {/* Managed Deployments List */}
      <div className="space-y-3">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
          Managed Portfolio Deployments ({projects.length})
        </h3>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {projects.map((proj) => (
            <div
              key={proj.slug}
              className={`nordic-card flex flex-col justify-between p-4 ${
                !proj.visible ? "opacity-55" : ""
              }`}
            >
              <div>
                {proj.imageUrl ? (
                  <div className="mb-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proj.imageUrl}
                      alt={proj.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-cyan-300">
                      {proj.category}
                    </span>
                    <h4 className="font-display text-base font-bold text-white">
                      {proj.title}
                    </h4>
                  </div>
                  <a
                    href={proj.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-300 hover:text-cyan-200"
                    title="Open URL"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-300">
                  {proj.summary}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sky-400/15 pt-3">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleProperty(proj, "visible")}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                      proj.visible
                        ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-600 bg-[#050B14] text-slate-400"
                    }`}
                  >
                    {proj.visible ? (
                      <>
                        <Eye className="h-3 w-3" /> Visible
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Hidden
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleProperty(proj, "featured")}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                      proj.featured
                        ? "border-cyan-300/50 bg-sky-500/20 text-cyan-200"
                        : "border-sky-400/15 bg-[#050B14] text-slate-400"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    Featured
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-300/35 bg-sky-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-sky-500/30">
                    <ImagePlus className="h-3 w-3" />
                    <span>{proj.imageUrl ? "Change Photo" : "Add Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        try {
                          const uploaded = await uploadOrCompressImage(
                            file,
                            "portfolio"
                          );
                          const updated: PortfolioProject = {
                            ...proj,
                            imageUrl: uploaded,
                          };
                          setProjects((prev) =>
                            prev.map((p) =>
                              p.slug === proj.slug ? updated : p
                            )
                          );
                          await Promise.allSettled([
                            isFirebaseAuthed
                              ? upsertFirestorePortfolioProject(updated)
                              : Promise.resolve(),
                            fetch("/api/portfolio", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify(updated),
                            }),
                          ]);
                          setStatusNote(`Uploaded photo for [${proj.title}].`);
                        } catch {
                          setStatusNote(
                            "Photo compression failed. Try another image."
                          );
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => loadIntoEditor(proj)}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-400/25 bg-[#050B14] px-3 py-1 font-mono text-[11px] text-sky-200 hover:border-cyan-300 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
