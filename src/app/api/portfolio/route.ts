import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { portfolioProjects } from "@/db/schema";
import { INITIAL_PORTFOLIO_PROJECTS, type PortfolioCategory, type PortfolioProject } from "@/data/portfolio";
import { readFallbackStore, writeFallbackStore } from "@/lib/server-store";

export async function GET() {
  try {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(portfolioProjects)
        .orderBy(desc(portfolioProjects.createdAt));

      if (rows.length > 0) {
        const dbMap = new Map(
          rows.map((r) => [
            r.slug,
            {
              id: r.slug,
              slug: r.slug,
              title: r.title,
              category: r.category as PortfolioCategory,
              url: r.url,
              summary: r.summary,
              architecture: r.architecture,
              metrics: r.metrics,
              tags: Array.isArray(r.tags) ? r.tags : ["Next.js", "Vercel"],
              imageUrl: r.imageUrl || "",
              featured: r.featured,
              visible: r.visible,
              createdAt: r.createdAt.toISOString(),
            } satisfies PortfolioProject,
          ])
        );

        const merged: PortfolioProject[] = [
          ...Array.from(dbMap.values()),
          ...INITIAL_PORTFOLIO_PROJECTS.filter((p) => !dbMap.has(p.slug)),
        ];

        return NextResponse.json({ source: "neon", items: merged });
      }
    }
  } catch {
    // Fallback store below
  }

  const store = readFallbackStore();
  return NextResponse.json({
    source: "fallback",
    items: store.portfolio,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const rawSlug =
      String(body.slug || title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `project-${Date.now()}`;
    const category = (
      ["E-Commerce", "Gaming & 3D", "SaaS & Finance", "Hospitality & Brands"].includes(
        body.category
      )
        ? body.category
        : "SaaS & Finance"
    ) as PortfolioCategory;
    const url = String(body.url || "").trim();
    const summary = String(body.summary || "").trim();
    const architecture =
      String(body.architecture || "").trim() ||
      "Engineered by The Hatake IT Engineering Team on Next.js, Vercel Edge, and serverless persistence.";
    const metrics = String(body.metrics || "Production Vercel Deployment").trim();
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
      : ["Next.js", "Vercel"];
    const rawImageUrl = String(body.imageUrl || "").trim();
    const imageUrl =
      rawImageUrl === "" ||
      ((rawImageUrl.startsWith("https://") ||
        rawImageUrl.startsWith("http://") ||
        rawImageUrl.startsWith("/") ||
        rawImageUrl.startsWith("data:image/")) &&
        rawImageUrl.length <= 400000)
        ? rawImageUrl
        : "";
    const featured = Boolean(body.featured);
    const visible = body.visible !== undefined ? Boolean(body.visible) : true;

    if (!title || !url.startsWith("http")) {
      return NextResponse.json(
        { error: "Valid project title and http(s) URL are required." },
        { status: 400 }
      );
    }

    const project: PortfolioProject = {
      id: rawSlug,
      slug: rawSlug,
      title,
      category,
      url,
      summary: summary || `${title} — Production web platform deployed by Hatake IT.`,
      architecture,
      metrics,
      tags: tags.length ? tags : ["Next.js", "Vercel"],
      imageUrl,
      featured,
      visible,
      createdAt: new Date().toISOString(),
    };

    const db = getDb();
    if (db) {
      try {
        await db
          .insert(portfolioProjects)
          .values({
            slug: project.slug,
            title: project.title,
            category: project.category,
            url: project.url,
            summary: project.summary,
            architecture: project.architecture,
            metrics: project.metrics,
            tags: project.tags,
            imageUrl: project.imageUrl || "",
            featured: project.featured,
            visible: project.visible,
          })
          .onConflictDoUpdate({
            target: portfolioProjects.slug,
            set: {
              title: project.title,
              category: project.category,
              url: project.url,
              summary: project.summary,
              architecture: project.architecture,
              metrics: project.metrics,
              tags: project.tags,
              imageUrl: project.imageUrl || "",
              featured: project.featured,
              visible: project.visible,
            },
          });
      } catch {
        // Continue to runtime store update
      }
    }

    const store = readFallbackStore();
    const exists = store.portfolio.some((p) => p.slug === project.slug);
    store.portfolio = exists
      ? store.portfolio.map((p) => (p.slug === project.slug ? project : p))
      : [project, ...store.portfolio];
    writeFallbackStore(store);

    return NextResponse.json({ ok: true, item: project });
  } catch {
    return NextResponse.json({ error: "Invalid project payload." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const db = getDb();
    if (db) {
      try {
        await db.delete(portfolioProjects).where(eq(portfolioProjects.slug, slug));
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    store.portfolio = store.portfolio.filter((p) => p.slug !== slug);
    writeFallbackStore(store);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}
