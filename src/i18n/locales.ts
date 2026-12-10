export const LOCALES = ["en", "sv", "zh"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Short switcher labels, shown in the header. */
export const LOCALE_SWITCH_LABELS: Record<Locale, string> = {
  en: "EN",
  sv: "SV",
  zh: "中文",
};

/** Full names for accessible labels. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  sv: "Svenska",
  zh: "中文",
};

/** BCP-47 tags used for <html lang> and hreflang. */
export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  sv: "sv-SE",
  zh: "zh-CN",
};

export const LOCALE_HOMES: Record<Locale, string> = {
  en: "/",
  sv: "/sv",
  zh: "/zh",
};

/**
 * Routes that exist in translated form. Everything else is English-only, so
 * localised pages fall back to English rather than linking to a 404.
 */
const TRANSLATED_PATHS = ["/store", "/pricing", "/capabilities", "/inquire"] as const;

export function localizedPath(basePath: string, locale: Locale): string {
  if (locale === "en") return basePath;
  if (basePath === "/") return LOCALE_HOMES[locale];
  const translated = TRANSLATED_PATHS.some(
    (path) => basePath === path || basePath.startsWith(`${path}/`)
  );
  return translated ? `/${locale}${basePath}` : basePath;
}

/** The best equivalent of the current page in another language. */
export function equivalentPath(pathname: string, target: Locale): string {
  const base = pathname.replace(/^\/(sv|zh)(?=\/|$)/, "") || "/";
  if (base === "/") return LOCALE_HOMES[target];
  const translated = TRANSLATED_PATHS.some(
    (path) => base === path || base.startsWith(`${path}/`)
  );
  if (!translated) return LOCALE_HOMES[target];
  return target === "en" ? base : `/${target}${base}`;
}

/**
 * The locale of the current path. Localised routes carry an /sv or /zh prefix;
 * everything else is English.
 */
export function localeFromPathname(pathname: string): Locale {
  if (pathname === "/sv" || pathname.startsWith("/sv/")) return "sv";
  if (pathname === "/zh" || pathname.startsWith("/zh/")) return "zh";
  return "en";
}
