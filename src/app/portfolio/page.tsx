"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { onAuthStateChanged } from "firebase/auth";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Images,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  DEPLOYMENT_STATUSES,
  ENGINEERING_STACK,
  FLAGSHIP_CASE_STUDIES,
  INITIAL_PORTFOLIO_PROJECTS,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_CATEGORY_LABELS,
  PROOF_STATS,
  getDeploymentStatus,
  type DeploymentStatus,
  type PortfolioCategory,
  type PortfolioGalleryImage,
  type PortfolioProject,
} from "@/data/portfolio";
import { auth, subscribeFirestoreCollection } from "@/lib/firebase";
import { PORTFOLIO_COVERS } from "@/data/portfolio-covers";
import { PORTFOLIO_GALLERIES } from "@/data/portfolio-galleries";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";

const STATUS_BADGE: Record<DeploymentStatus, string> = {
  "Client Production":
    "border-emerald-400/40 bg-emerald-500/10 text-emerald-200",
  "Proprietary Venture": "border-cyan-300/40 bg-sky-500/15 text-cyan-200",
  "R&D / Prototype": "border-amber-300/35 bg-amber-500/10 text-amber-200",
};

/** A .gif needs to be shown whole and in motion, not cropped like a still. */
function isAnimation(src: string): boolean {
  return /\.gif(\?|$)/i.test(src);
}

/**
 * Everything the modal can show for a project, in order: the card cover, the
 * legacy single image, then the hand-curated gallery or the captured one
 * (hero, mid-page, lower page, GIF loop, mobile). Duplicates are dropped so a
 * cover that is also gallery shot #1 does not appear twice.
 */
function collectGallery(project: PortfolioProject): PortfolioGalleryImage[] {
  const cover = project.coverImage || PORTFOLIO_COVERS[project.slug];
  const photos: PortfolioGalleryImage[] = [
    ...(cover
      ? [{ src: cover, caption: `${project.title} — live interface` }]
      : []),
    ...(project.imageUrl
      ? [{ src: project.imageUrl, caption: project.title }]
      : []),
    // Captured page/game shots first, then any hand-curated art for the build.
    ...(PORTFOLIO_GALLERIES[project.slug] ?? []),
    ...(project.gallery ?? []),
  ];

  const seen = new Set<string>();
  return photos.filter((photo) => {
    if (!photo.src || seen.has(photo.src)) return false;
    seen.add(photo.src);
    return true;
  });
}

export default function PortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>(
    INITIAL_PORTFOLIO_PROJECTS
  );
  const [activeCategory, setActiveCategory] = useState<"All" | PortfolioCategory>(
    "All"
  );
  const [activeStatus, setActiveStatus] = useState<"All" | DeploymentStatus>(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  // Hydrate latest deployment entries from /api/portfolio (Neon DB / CMS store)
  useEffect(() => {
    let active = true;
    fetch("/api/portfolio")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setProjects(data.items);
        }
      })
      .catch(() => {
        // Keep the pre-seeded archive
      });

    return () => {
      active = false;
    };
  }, []);

  // Merge real-time Firestore CMS overrides when a studio session is active
  useEffect(() => {
    let unsubFirestore: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubFirestore) {
        unsubFirestore();
        unsubFirestore = null;
      }
      if (user) {
        unsubFirestore = subscribeFirestoreCollection<PortfolioProject>(
          "portfolio",
          (fsItems) => {
            if (fsItems.length === 0) return;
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
      }
    });
    return () => {
      unsubAuth();
      if (unsubFirestore) unsubFirestore();
    };
  }, []);

  // Lock page scroll and wire Escape while the build-notes modal is open
  useEffect(() => {
    setGalleryIndex(0);
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
        return;
      }
      const count = collectGallery(selectedProject).length;
      if (count < 2) return;
      if (event.key === "ArrowRight") {
        setGalleryIndex((index) => (index + 1) % count);
      } else if (event.key === "ArrowLeft") {
        setGalleryIndex((index) => (index - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject]);

  const publicProjects = useMemo(
    () => projects.filter((project) => project.visible),
    [projects]
  );

  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publicProjects.filter((project) => {
      if (activeCategory !== "All" && project.category !== activeCategory) {
        return false;
      }
      if (activeStatus !== "All" && getDeploymentStatus(project) !== activeStatus) {
        return false;
      }
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [publicProjects, activeCategory, activeStatus, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of publicProjects) {
      counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
    }
    return counts;
  }, [publicProjects]);

  const projectBySlug = useMemo(
    () => new Map(publicProjects.map((project) => [project.slug, project])),
    [publicProjects]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
      {/* Hero */}
      <section className="space-y-6">
        <SectionEyebrow
          tag="Nordic Full-Stack & Applied AI Studio"
          code="Sweden / EU"
        />

        <h1 className="max-w-4xl font-display text-3xl font-bold leading-tight metallic-heading sm:text-5xl">
          Production software, spatial web interfaces, and verifiable AI —
          engineered to ship.
        </h1>

        <p className="max-w-3xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
          Hatake IT is an independent Swedish software studio building high-SKU
          commerce infrastructure, browser-native 3D applications, and
          evidence-grounded AI workflows. Because we operate our own pan-European
          commerce and gaming ecosystems alongside external builds, we architect
          every system for live operational constraints rather than static
          mockups.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/inquire"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white shadow-ice-sm transition-all hover:shadow-ice-md"
          >
            <span>Book an Architecture Review</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#selected-work"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#0B192C]/70 px-6 py-3 font-mono text-xs font-medium text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
          >
            <span>Explore Selected Work ↓</span>
          </a>
        </div>

        {/* Verified proof strip */}
        <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROOF_STATS.map((stat) => (
            <div
              key={stat.value}
              className="nordic-card metallic-sheen flex flex-col gap-1.5 p-4"
            >
              <span className="font-display text-2xl font-bold text-white">
                {stat.value}
              </span>
              <span className="text-xs leading-relaxed text-slate-300/85">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Original IP franchise band */}
      <section className="mt-6 nordic-card metallic-sheen border-[#F2A900]/25 p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2C24A]">
              Original IP franchise // GlimmerFall
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
              A trading-card game built from zero, with the alpha run already printed.
            </h2>
          </div>
          <Link
            href="/investor"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#F2A900]/50 bg-[#F2A900]/10 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F2C24A] hover:border-[#F2A900] hover:text-white"
          >
            Back the franchise
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { value: "300+", label: "Unique cards in the first set" },
            { value: "Alpha", label: "Starter deck run completed" },
            { value: "6", label: "Projects in the franchise" },
            { value: "7", label: "Live GlimmerFall sites" },
          ].map((stat) => (
            <div
              key={stat.value}
              className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3"
            >
              <p className="font-display text-lg font-bold text-[#F2C24A] sm:text-xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-slate-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Studio positioning */}
      <section className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionEyebrow tag="How We Engineer" />
          <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
            Built Like Owners, Delivered Like a Senior Engineering Team
          </h2>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-slate-300/90 lg:col-span-8 lg:text-base">
          <p>
            Most agencies hand over design files and exit before production
            traffic arrives. Because Hatake IT actively builds and operates its
            own high-SKU retail, B2B wholesale, and cross-title web gaming
            ventures in Sweden, our engineering standards are shaped by real
            inventory synchronization, checkout reliability, mobile frame
            budgets, and European compliance.
          </p>
          <p>
            We stay deliberately compact, senior-led, and discreet under NDA
            whenever engagements require confidentiality. Rather than making
            unprovable claims about &ldquo;hallucination-free AI&rdquo;, we design
            controlled, auditable agentic systems aligned with EU AI Act Article
            50 transparency expectations: separating generation from verification,
            grounding responses in traceable source records, enforcing explicit
            refusal states when required data is missing, and preserving full
            execution logs for human review.
          </p>
        </div>
      </section>

      <RunicCircuitDivider className="my-10" />

      {/* Tier 1 — Flagship case studies */}
      <section id="selected-work" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-3">
            <SectionEyebrow tag="Selected Work" code="4 FLAGSHIP PILLARS" />
            <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
              Flagship Case Studies
            </h2>
            <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
              Four programmes that show how we reason about a constraint before
              we write code. Everything else lives in the deployment archive
              below.
            </p>
          </div>
          <a
            href="#archive"
            className="inline-flex shrink-0 items-center gap-2 font-mono text-xs text-cyan-300 hover:text-white"
          >
            <span>Jump to full archive</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {FLAGSHIP_CASE_STUDIES.map((study, index) => {
            const anchor = projectBySlug.get(study.anchorSlug);
            return (
              <motion.article
                key={study.code}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                className="nordic-card metallic-sheen flex flex-col gap-5 p-5 sm:p-6"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-cyan-300/40 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-200">
                      {study.code}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {study.discipline}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {study.title}
                  </h3>
                  <p className="font-mono text-[11px] leading-relaxed text-sky-300/80">
                    {study.role}
                  </p>
                </div>

                <dl className="space-y-3.5 text-sm leading-relaxed">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                      The Problem
                    </dt>
                    <dd className="mt-1 text-slate-300/90">{study.problem}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                      Architectural Decisions
                    </dt>
                    <dd className="mt-1 text-slate-300/90">{study.decisions}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                      Outcome &amp; Proof
                    </dt>
                    <dd className="mt-1 text-slate-200">{study.outcome}</dd>
                  </div>
                </dl>

                <div className="mt-auto space-y-3 border-t border-sky-400/15 pt-4">
                  <p className="font-mono text-[11px] leading-relaxed text-slate-400">
                    Scope: {study.scope}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {study.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-sky-400/15 bg-[#050B14]/85 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`#${study.anchorSlug}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-3.5 font-mono text-[11px] text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Builds in this programme</span>
                    </a>
                    {anchor ? (
                      <a
                        href={anchor.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-3.5 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-sky-500/35"
                      >
                        <span>Open live</span>
                        <ExternalLink className="h-3.5 w-3.5 text-cyan-300" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      <RunicCircuitDivider className="my-10" />

      {/* Tier 2 — Full deployment archive */}
      <section id="archive" className="scroll-mt-24 space-y-6">
        <div className="max-w-3xl space-y-3">
          <SectionEyebrow
            tag="Full Deployment Archive"
            code={`${publicProjects.length} BUILDS`}
          />
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            Complete Engineering Index
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
            Filter by sector or engagement type. Every entry states whether it is
            a client production, a proprietary Hatake venture, or a technical
            prototype, and links to the live deployment or its build notes.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400/70" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stack, sector, or title..."
            aria-label="Search deployment archive"
            className="min-h-[46px] w-full rounded-xl border border-sky-400/25 bg-[#0B192C]/80 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
          />
        </div>

        {/* Category + status filters */}
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {PORTFOLIO_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative min-h-[42px] shrink-0 rounded-xl px-4 py-2 font-mono text-xs font-medium transition-colors ${
                    active
                      ? "text-white"
                      : "border border-sky-400/15 bg-[#0B192C]/55 text-slate-300 hover:border-sky-400/35 hover:text-white"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="portfolio-cat-pill"
                      className="absolute inset-0 rounded-xl border border-cyan-300/60 bg-gradient-to-r from-sky-500/30 to-cyan-400/25 shadow-ice-sm"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                    />
                  ) : null}
                  <span className="relative z-10">
                    {category === "All"
                      ? `All (${publicProjects.length})`
                      : `${PORTFOLIO_CATEGORY_LABELS[category]} (${
                          categoryCounts.get(category) ?? 0
                        })`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
              Status
            </span>
            <button
              type="button"
              onClick={() => setActiveStatus("All")}
              className={`min-h-[34px] rounded-lg border px-3 font-mono text-[11px] transition-colors ${
                activeStatus === "All"
                  ? "border-cyan-300/60 bg-sky-500/20 text-white"
                  : "border-sky-400/15 bg-[#0B192C]/55 text-slate-300 hover:text-white"
              }`}
            >
              All
            </button>
            {DEPLOYMENT_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveStatus(status)}
                className={`min-h-[34px] rounded-lg border px-3 font-mono text-[11px] transition-colors ${
                  activeStatus === status
                    ? STATUS_BADGE[status]
                    : "border-sky-400/15 bg-[#0B192C]/55 text-slate-300 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Deployment grid */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project) => {
              const status = getDeploymentStatus(project);
              const shotCount = collectGallery(project).length;
              // A cover if one was captured for the card, otherwise the first
              // gallery shot (the hero), so every card shows a picture.
              const cardImage =
                project.coverImage ||
                PORTFOLIO_COVERS[project.slug] ||
                PORTFOLIO_GALLERIES[project.slug]?.[0]?.src;
              return (
                <motion.article
                  key={project.slug}
                  id={project.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.24 }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open gallery and build notes for ${project.title}`}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  className="nordic-card nordic-card-hover metallic-sheen flex cursor-pointer scroll-mt-24 flex-col justify-between p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:p-6"
                >
                  <div>
                    {cardImage ? (
                      <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]">
                        <Image
                          src={cardImage}
                          alt={`${project.title} — live interface`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                        />
                        {shotCount > 0 ? (
                          <span className="absolute bottom-2 right-2 rounded-full border border-white/15 bg-[#050B14]/85 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                            {shotCount} shots
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full border border-sky-400/25 bg-[#050B14]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                        {PORTFOLIO_CATEGORY_LABELS[project.category]}
                      </span>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                          STATUS_BADGE[status]
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-bold leading-snug text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300/85 sm:text-sm">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="rounded-lg border border-sky-400/15 bg-[#050B14]/70 px-3 py-2 font-mono text-[11px] text-sky-200">
                      ⚡ {project.metrics}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-sky-400/15 bg-[#050B14]/85 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5 border-t border-sky-400/15 pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-3 py-2 font-mono text-[11px] font-medium text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
                      >
                        <Images className="h-3.5 w-3.5" />
                        Gallery{shotCount > 0 ? ` (${shotCount})` : ""} &amp; Notes
                      </button>
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open live deployment for ${project.title}`}
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 py-2 font-mono text-xs font-semibold text-white transition-all hover:bg-sky-500/35"
                      >
                        <span>Live</span>
                        <ExternalLink className="h-3.5 w-3.5 text-cyan-300" />
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {visibleProjects.length === 0 ? (
          <div className="nordic-card p-10 text-center">
            <p className="font-display text-lg text-white">
              No deployments matched your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setActiveStatus("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl border border-cyan-300/40 bg-sky-500/15 px-4 py-2 font-mono text-xs text-cyan-200"
            >
              Reset Filters
            </button>
          </div>
        ) : null}
      </section>

      <RunicCircuitDivider className="my-10" />

      {/* Engineering stack & governance */}
      <section className="space-y-6">
        <div className="max-w-3xl space-y-3">
          <SectionEyebrow tag="Engineering Stack" code="4 OPERATIONAL GUARANTEES" />
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            Stack &amp; Operational Governance
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
            The stack is organised by the guarantee it buys you, not by logo
            count — edge delivery, serverless data, spatial UI, and EU-aligned
            agentic delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ENGINEERING_STACK.map((row) => (
            <div key={row.layer} className="nordic-card p-5">
              <div className="flex items-center gap-2">
                {row.layer.startsWith("Agentic") ? (
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                ) : row.layer.startsWith("Edge") ? (
                  <Globe className="h-4 w-4 text-cyan-300" />
                ) : row.layer.startsWith("Serverless") ? (
                  <Boxes className="h-4 w-4 text-cyan-300" />
                ) : (
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                )}
                <h3 className="font-display text-base font-bold text-white">
                  {row.layer}
                </h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {row.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-sky-400/20 bg-[#050B14]/85 px-2 py-0.5 font-mono text-[10px] text-sky-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300/85 sm:text-sm">
                {row.outcome}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Conversion CTA */}
      <section className="nordic-card metallic-sheen mt-12 p-6 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Have a platform, storefront, or AI workflow to ship?
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
            Share what you are building, your timeline, and your technical
            constraints. You will speak directly with the engineers who architect
            and ship the software — under mutual NDA whenever required.
          </p>
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Link
              href="/inquire"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white shadow-ice-sm transition-all hover:shadow-ice-md"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="mailto:hello@hatake.it"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 px-2 font-mono text-xs text-cyan-300 hover:text-white"
            >
              <span>Or email hello@hatake.it</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Project build-notes modal — fixed, centered, only the body scrolls */}
      <AnimatePresence>
        {selectedProject ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
            onClick={() => setSelectedProject(null)}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#050B14]/85 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="portfolio-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              onClick={(event) => event.stopPropagation()}
              className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-cyan-300/35 bg-[#081526]/98 p-4 shadow-ice-lg backdrop-blur-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-6 md:max-w-4xl lg:max-w-5xl lg:p-7"
            >
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-sky-400/15 pb-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                      {PORTFOLIO_CATEGORY_LABELS[selectedProject.category]}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                        STATUS_BADGE[getDeploymentStatus(selectedProject)]
                      }`}
                    >
                      {getDeploymentStatus(selectedProject)}
                    </span>
                  </div>
                  <h3
                    id="portfolio-modal-title"
                    className="mt-1.5 font-display text-xl font-bold leading-snug text-white sm:text-2xl"
                  >
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close build notes"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* The only scrollable region in the dialog */}
              <div className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-[#050B14]/85 px-4 py-3">
                  <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-slate-300">
                    <Globe className="h-4 w-4 shrink-0 text-cyan-300" />
                    <span className="truncate">{selectedProject.url}</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    ⚡ {selectedProject.metrics}
                  </span>
                </div>

                {/* Project gallery */}
                {(() => {
                  const photos = collectGallery(selectedProject);

                  if (photos.length === 0) {
                    return (
                      <div className="relative overflow-hidden rounded-2xl border border-sky-400/20 bg-gradient-to-br from-[#0B192C] via-[#071527] to-[#050B14] p-5 sm:p-7">
                        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-2xl" />
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                          Deployment gallery
                        </p>
                        <p className="mt-2 font-display text-lg font-bold text-white">
                          {selectedProject.title}
                        </p>
                        <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-slate-400">
                          Photos for this build are captured on the live site. Open
                          the preview to see the current deployment, or ask for the
                          full visual walkthrough.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {selectedProject.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded border border-sky-400/20 bg-[#050B14]/80 px-2 py-0.5 font-mono text-[10px] text-sky-200"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  const activeIndex = Math.min(galleryIndex, photos.length - 1);
                  const active = photos[activeIndex];
                  return (
                    <div className="space-y-2.5">
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-sky-400/20 bg-[#050B14] sm:aspect-[16/10] lg:aspect-[16/9]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={active.src}
                          alt={active.caption}
                          className={`h-full w-full ${
                            isAnimation(active.src) ? "object-contain" : "object-cover"
                          }`}
                        />
                        {isAnimation(active.src) ? (
                          <span className="absolute left-2 top-2 rounded-full border border-cyan-300/60 bg-[#050B14]/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-200">
                            GIF
                          </span>
                        ) : null}
                        {photos.length > 1 ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setGalleryIndex(
                                  (activeIndex - 1 + photos.length) % photos.length
                                )
                              }
                              aria-label="Previous gallery image"
                              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#050B14]/85 text-white"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setGalleryIndex((activeIndex + 1) % photos.length)
                              }
                              aria-label="Next gallery image"
                              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#050B14]/85 text-white"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                            <span className="absolute bottom-2 right-2 rounded-full border border-white/15 bg-[#050B14]/85 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                              {activeIndex + 1} / {photos.length}
                            </span>
                          </>
                        ) : null}
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {active.caption}
                      </p>
                      {photos.length > 1 ? (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {photos.map((photo, index) => (
                            <button
                              key={`${photo.src}-${index}`}
                              type="button"
                              onClick={() => setGalleryIndex(index)}
                              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border bg-[#050B14] transition-all ${
                                index === activeIndex
                                  ? "border-cyan-300 ring-2 ring-cyan-300/40"
                                  : "border-sky-400/20 opacity-70 hover:opacity-100"
                              }`}
                              aria-label={`Show gallery image ${index + 1}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.src}
                                alt={photo.caption}
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })()}

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                    Platform Overview
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    {selectedProject.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-sky-400/15 bg-[#0B192C]/70 p-4">
                  <h4 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                    <Layers className="h-3.5 w-3.5" />
                    Engineering Notes
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {selectedProject.architecture}
                  </p>
                </div>

                {selectedProject.note ? (
                  <div className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-4">
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-amber-200">
                      Naming &amp; Attribution Note
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-amber-100/90">
                      {selectedProject.note}
                    </p>
                  </div>
                ) : null}

                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                    Verified Stack
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-sky-400/25 bg-[#050B14] px-3 py-1 font-mono text-xs text-cyan-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex shrink-0 flex-col gap-3 border-t border-sky-400/15 pt-4 sm:flex-row">
                <a
                  href={selectedProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white shadow-ice-sm"
                >
                  <span>Open Live Preview</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link
                  href="/inquire"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#050B14] px-6 py-3 text-sm font-medium text-slate-200 hover:border-cyan-300/50 hover:text-white"
                >
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  <span>Request Similar Build</span>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
