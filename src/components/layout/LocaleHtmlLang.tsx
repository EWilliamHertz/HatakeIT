"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { HTML_LANG, localeFromPathname } from "@/i18n/locales";

/**
 * The root layout renders one <html lang="en"> for every route; translated
 * routes need the correct BCP-47 tag for screen readers, hyphenation and
 * search engines. One client component keyed to the pathname keeps that in a
 * single place instead of every localised view setting it on mount.
 */
export function LocaleHtmlLang() {
  const pathname = usePathname() || "/";
  const locale = localeFromPathname(pathname);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);

  return null;
}
