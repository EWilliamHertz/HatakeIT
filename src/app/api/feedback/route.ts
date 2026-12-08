import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { feedback } from "@/db/schema";
import { readFallbackStore, writeFallbackStore } from "@/lib/server-store";

export async function GET() {
  try {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(feedback)
        .orderBy(desc(feedback.createdAt));
      return NextResponse.json({
        source: "neon",
        items: rows.map((r) => ({
          id: String(r.id),
          rating: r.rating,
          projectRef: r.projectRef || "",
          category: r.category,
          message: r.message,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        })),
      });
    }
  } catch {
    // Fallback gracefully
  }

  const store = readFallbackStore();
  return NextResponse.json({
    source: "fallback",
    items: store.feedback,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const projectRef = String(body.projectRef || "").trim().slice(0, 160);
    const category = ["UX", "Performance", "General"].includes(body.category)
      ? body.category
      : "General";
    const message = String(body.message || "").trim();

    if (message.length < 3) {
      return NextResponse.json(
        { error: "Feedback message must be at least 3 characters." },
        { status: 400 }
      );
    }

    const db = getDb();
    if (db) {
      try {
        const [inserted] = await db
          .insert(feedback)
          .values({
            rating,
            projectRef,
            category,
            message,
            status: "New",
          })
          .returning();

        return NextResponse.json({
          ok: true,
          source: "neon",
          item: {
            ...inserted,
            id: String(inserted.id),
            createdAt: inserted.createdAt.toISOString(),
          },
        });
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    const item = {
      id: `fb-${Date.now()}`,
      rating,
      projectRef,
      category,
      message,
      status: "New" as const,
      createdAt: new Date().toISOString(),
    };
    store.feedback = [item, ...store.feedback];
    writeFallbackStore(store);

    return NextResponse.json({ ok: true, source: "fallback", item });
  } catch {
    return NextResponse.json(
      { error: "Invalid feedback payload." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();
    if (!id || !["New", "In Review", "Completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
    }

    const db = getDb();
    if (db && /^\d+$/.test(String(id))) {
      try {
        await db
          .update(feedback)
          .set({ status })
          .where(eq(feedback.id, Number(id)));
        return NextResponse.json({ ok: true, source: "neon" });
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    store.feedback = store.feedback.map((item) =>
      item.id === String(id) ? { ...item, status } : item
    );
    writeFallbackStore(store);
    return NextResponse.json({ ok: true, source: "fallback" });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}
