"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { onAuthStateChanged } from "firebase/auth";
import {
  ExternalLink,
  Search,
  X,
  Layers,
  Sparkles,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import {
  INITIAL_PORTFOLIO_PROJECTS,
  PORTFOLIO_CATEGORIES,
  type PortfolioCategory,
  type PortfolioProject,
} from "@/data/portfolio";
import { auth, subscribeFirestoreCollection } from "@/lib/firebase";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";

export default function PortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>(
    INITIAL_PORTFOLIO_PROJECTS
  );
  const [activeCategory, setActiveCategory] = useState<"All" | PortfolioCategory>(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);

  // Hydrate latest portfolio entries from /api/portfolio (Neon DB / CMS runtime store)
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
        // Keep pre-seeded INITIAL_PORTFOLIO_PROJECTS
      });

    return () => {
      active = false;
    };
  }, []);

  // Also merge real-time Firestore CMS overrides when an authenticated studio session is active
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

  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (!project.visible) return false;
      const matchesCat =
        activeCategory === "All" || project.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, activeCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-4">
          <SectionEyebrow
            tag="The Vercel Resume"
            code={`${visibleProjects.length} LIVE PLATFORMS`}
          />
          <h1 className="font-display text-3xl font-bold sm:text-5xl metallic-heading">
            Production Web &amp; AI Platforms Engineered by Hatake IT.
          </h1>
          <p className="text-base leading-relaxed text-slate-300/90 sm:text-lg">
            A live technical resume of commercial storefronts, spatial 3D game
            ecosystems, financial telemetry suites, and brand platforms deployed
            by The Hatake IT Engineering Team.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400/70" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stack, domain, or title..."
            aria-label="Filter portfolio deployments"
            className="min-h-[46px] w-full rounded-xl border border-sky-400/25 bg-[#0B192C]/80 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Bar (Mobile horizontal scroll + Framer Motion active pill) */}
      <div className="mt-7 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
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
              <span className="relative z-10">{category}</span>
            </button>
          );
        })}
      </div>

      <RunicCircuitDivider className="my-5" />

      {/* Project Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {visibleProjects.map((project) => (
            <motion.article
              key={project.slug}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24 }}
              className="nordic-card nordic-card-hover metallic-sheen flex flex-col justify-between p-5 sm:p-6"
            >
              <div>
                {project.imageUrl ? (
                  <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                ) : null}

                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-sky-400/25 bg-[#050B14]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    {project.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Production
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-white sm:text-xl">
                  {project.title}
                </h2>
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
                    className="flex-1 min-h-[42px] rounded-xl border border-sky-400/25 bg-[#050B14]/80 px-3.5 py-2 font-mono text-xs font-medium text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white"
                  >
                    Architecture Specs
                  </button>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open live deployment for ${project.title}`}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-4 py-2 font-mono text-xs font-semibold text-white transition-all hover:bg-sky-500/35"
                  >
                    <span>Live</span>
                    <ExternalLink className="h-3.5 w-3.5 text-cyan-300" />
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      {visibleProjects.length === 0 ? (
        <div className="nordic-card mt-8 p-10 text-center">
          <p className="font-display text-lg text-white">
            No deployments matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setSearchQuery("");
            }}
            className="mt-4 rounded-xl border border-cyan-300/40 bg-sky-500/15 px-4 py-2 font-mono text-xs text-cyan-200"
          >
            Reset Filters
          </button>
        </div>
      ) : null}

      {/* Project Architecture Detail Drawer / Modal */}
      <AnimatePresence>
        {selectedProject ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="fixed inset-0 z-50 bg-[#050B14]/80 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="portfolio-drawer-title"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-cyan-300/35 bg-[#081526]/98 p-6 shadow-ice-lg backdrop-blur-2xl sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-sky-400/15 pb-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                    {selectedProject.category} {"//"} Hatake IT Deployment
                  </span>
                  <h3
                    id="portfolio-drawer-title"
                    className="mt-1 font-display text-2xl font-bold text-white"
                  >
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-5">
                {selectedProject.imageUrl ? (
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedProject.imageUrl}
                      alt={selectedProject.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-[#050B14]/85 px-4 py-3">
                  <span className="flex items-center gap-2 font-mono text-xs text-slate-300 truncate">
                    <Globe className="h-4 w-4 shrink-0 text-cyan-300" />
                    <span className="truncate">{selectedProject.url}</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    ⚡ {selectedProject.metrics}
                  </span>
                </div>

                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-sky-300">
                    Platform Overview
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    {selectedProject.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-sky-400/15 bg-[#0B192C]/70 p-4">
                  <h4 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                    <Layers className="h-3.5 w-3.5" />
                    Engineering &amp; Infrastructure Notes
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {selectedProject.architecture}
                  </p>
                </div>

                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-sky-300">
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

                <div className="flex flex-col gap-3 border-t border-sky-400/15 pt-5 sm:flex-row">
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
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
