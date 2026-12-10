import type { MetadataRoute } from "next";

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://hatake.it").replace(
  /\/$/,
  ""
);

/**
 * Public routes only. /admin is excluded (robots-blocked), and /investor is
 * left out on purpose while its offering language is under legal review.
 */
const ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/sv", priority: 0.9, changeFrequency: "weekly" },
  { path: "/zh", priority: 0.8, changeFrequency: "weekly" },
  { path: "/portfolio", priority: 0.9, changeFrequency: "weekly" },
  { path: "/ai-solutions", priority: 0.9, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "weekly" },
  { path: "/sv/pricing", priority: 0.8, changeFrequency: "weekly" },
  { path: "/zh/pricing", priority: 0.7, changeFrequency: "weekly" },
  { path: "/store", priority: 0.8, changeFrequency: "weekly" },
  { path: "/sv/store", priority: 0.7, changeFrequency: "weekly" },
  { path: "/zh/store", priority: 0.6, changeFrequency: "weekly" },
  { path: "/capabilities", priority: 0.7, changeFrequency: "monthly" },
  { path: "/sv/capabilities", priority: 0.6, changeFrequency: "monthly" },
  { path: "/zh/capabilities", priority: 0.5, changeFrequency: "monthly" },
  { path: "/inquire", priority: 0.9, changeFrequency: "monthly" },
  { path: "/sv/inquire", priority: 0.8, changeFrequency: "monthly" },
  { path: "/zh/inquire", priority: 0.7, changeFrequency: "monthly" },
  { path: "/board", priority: 0.6, changeFrequency: "weekly" },
  { path: "/memo", priority: 0.5, changeFrequency: "monthly" },
  { path: "/memoirs", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ROUTES.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
