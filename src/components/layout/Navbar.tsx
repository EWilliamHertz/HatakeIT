"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Cpu,
  Layers,
  Briefcase,
  ShoppingBag,
  Tag,
  MessageSquarePlus,
  Menu,
  X,
  ArrowUpRight,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_COPY } from "@/i18n/ui";
import {
  LOCALES,
  LOCALE_HOMES,
  LOCALE_NAMES,
  LOCALE_SWITCH_LABELS,
  equivalentPath,
  localeFromPathname,
  localizedPath,
  type Locale,
} from "@/i18n/locales";

const NAV_ICONS = [Home, Cpu, Briefcase, ShoppingBag, Tag, Layers, MessageSquarePlus];

function LocaleSwitcher({
  locale,
  label,
  currentPath,
  className,
  itemClassName,
}: {
  locale: Locale;
  label: string;
  currentPath: string;
  className?: string;
  itemClassName?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex items-center gap-0.5 rounded-full border border-sky-400/20 bg-[#0B192C]/70 p-0.5",
        className
      )}
    >
      {LOCALES.map((code) => (
        <Link
          key={code}
          href={equivalentPath(currentPath, code)}
          title={LOCALE_NAMES[code]}
          aria-current={code === locale ? "true" : undefined}
          className={cn(
            "inline-flex min-h-[30px] items-center justify-center rounded-full px-2.5 font-mono text-[11px] tracking-wide transition-colors",
            code === locale
              ? "bg-sky-500/25 text-white shadow-ice-sm"
              : "text-slate-400 hover:text-cyan-200",
            itemClassName
          )}
        >
          {LOCALE_SWITCH_LABELS[code]}
        </Link>
      ))}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname() || "/";
  const locale = localeFromPathname(pathname);
  const copy = NAV_COPY[locale];
  const homeHref = LOCALE_HOMES[locale];
  const navItems = copy.items.map((item, index) => ({
    ...item,
    href: localizedPath(item.href, locale),
    icon: NAV_ICONS[index] || Home,
  }));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === homeHref
      ? pathname === homeHref
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Sticky Top Navbar (Mobile + Desktop) */}
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          scrolled
            ? "border-b border-sky-400/20 bg-[#050B14]/88 backdrop-blur-xl shadow-[0_8px_32px_rgba(5,11,20,0.75)]"
            : "border-b border-sky-400/10 bg-[#050B14]/70 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Emblem (links home) + Wordmark */}
          <div className="group flex items-center gap-3">
            <Link
              href={homeHref}
              aria-label="Hatake IT — Back to homepage"
              className="relative z-10 h-[60px] w-[60px] shrink-0 translate-y-[7px] drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050B14]"
            >
              <Image
                src="/images/hatake-it-mark-2026-nav.png"
                alt="Hatake.IT — Trusted IT Solutions shield emblem"
                fill
                sizes="60px"
                className="object-contain"
                priority
              />
            </Link>
            <Link
              href={homeHref}
              className="flex flex-col focus:outline-none"
              aria-label="Hatake IT — Nordic Technology Home"
            >
              <span className="font-display text-base font-bold tracking-[0.14em] metallic-heading leading-none">
                HATAKE IT
              </span>
              <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.26em] text-sky-300/85 leading-none">
                Nordic Technology
              </span>
            </Link>
          </div>

          {/* Desktop Horizontal Navigation with Framer Motion layoutId */}
          <nav
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-sky-400/15 bg-[#0B192C]/60 px-1.5 py-1.5 backdrop-blur-md"
            aria-label="Primary Navigation"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors xl:px-3.5 xl:text-[13px]",
                    active
                      ? "text-white"
                      : "text-slate-300/80 hover:text-cyan-200"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="nordic-nav-pill"
                      className="absolute inset-0 rounded-full border border-cyan-300/40 bg-gradient-to-r from-sky-500/20 via-cyan-400/15 to-sky-500/20 shadow-ice-sm"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                  {active ? (
                    <motion.span
                      layoutId="nordic-nav-underline"
                      className="absolute bottom-0.5 left-4 right-4 h-[2px] rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right CTA + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5">
            <LocaleSwitcher
              locale={locale}
              label={copy.switcherLabel}
              currentPath={pathname}
              className="hidden md:flex"
            />
            <Link
              href={localizedPath("/inquire", locale)}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/45 bg-gradient-to-r from-sky-500/20 to-cyan-400/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-100 shadow-ice-sm transition-all hover:border-cyan-300 hover:from-sky-500/35 hover:to-cyan-400/30"
            >
              <span>{copy.cta}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-cyan-300" />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label={copy.drawerLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-[#0B192C]/80 text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white lg:hidden"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Glassmorphic Drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-[#050B14]/80 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-50 flex w-[84vw] max-w-xs flex-col justify-between border-l border-sky-400/25 bg-[#071120]/95 p-6 backdrop-blur-2xl lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between border-b border-sky-400/15 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-sky-400/30">
                      <Image
                        src="/images/hatake-it-mark-2026.png"
                        alt="Hatake.IT — Trusted IT Solutions shield emblem"
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold tracking-widest text-white">
                        HATAKE IT
                      </p>
                      <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-cyan-300">
                        Nordic Technology
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close drawer"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-sky-400/20 bg-[#0B192C] text-slate-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile Drawer Navigation">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-all",
                          active
                            ? "border-cyan-300/50 bg-sky-500/15 text-white shadow-ice-sm"
                            : "border-sky-400/10 bg-[#0B192C]/50 text-slate-300 hover:border-sky-400/30"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "h-4 w-4",
                              active ? "text-cyan-300" : "text-slate-400"
                            )}
                          />
                          {item.label}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-sky-400/60" />
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-3 border-t border-sky-400/15 pt-4">
                <LocaleSwitcher
                  locale={locale}
                  label={copy.switcherLabel}
                  currentPath={pathname}
                  className="w-full justify-between"
                  itemClassName="min-h-[40px] flex-1 text-xs"
                />
                <Link
                  href="/admin"
                  className="flex min-h-[44px] items-center justify-between rounded-xl border border-sky-400/15 bg-[#0B192C]/60 px-4 py-2.5 font-mono text-xs text-slate-300 hover:border-cyan-300/40 hover:text-cyan-200"
                >
                  <span className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-cyan-300" />
                    Engineering Admin & Academy
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <p className="font-mono text-[10px] text-slate-500">
                  Autonomous AI & Full-Stack Studio
                </p>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* Sleek Mobile Bottom Tab Bar (375px+ First) */}
      <nav
        aria-label="Mobile Quick Tab Bar"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-sky-400/20 bg-[#050B14]/92 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-7 gap-0.5 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-[9px] font-medium transition-colors",
                  active ? "text-cyan-300" : "text-slate-400 hover:text-slate-200"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="mobile-bottom-active"
                    className="absolute inset-0 rounded-xl border border-cyan-400/35 bg-sky-500/15"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                  />
                ) : null}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 leading-none">{item.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
