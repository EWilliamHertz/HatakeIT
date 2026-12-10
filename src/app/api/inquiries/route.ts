import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { readFallbackStore, writeFallbackStore } from "@/lib/server-store";
import { notifyLead } from "@/lib/notify";
import {
  DEFAULT_BUDGET_RANGE,
  DEFAULT_TIMELINE,
  SERVICE_CATEGORIES,
} from "@/data/inquiry";

export async function GET() {
  try {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(inquiries)
        .orderBy(desc(inquiries.createdAt));
      return NextResponse.json({
        source: "neon",
        items: rows.map((r) => ({
          id: String(r.id),
          name: r.name,
          email: r.email,
          serviceCategory: r.serviceCategory,
          budgetRange: r.budgetRange,
          timeline: r.timeline,
          details: r.details,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        })),
      });
    }
  } catch {
    // Gracefully degrade to local fallback store
  }

  const store = readFallbackStore();
  return NextResponse.json({
    source: "fallback",
    items: store.inquiries,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const rawCategory = String(body.serviceCategory || "AI Solutions").trim();
    const serviceCategory = SERVICE_CATEGORIES.includes(
      rawCategory as (typeof SERVICE_CATEGORIES)[number]
    )
      ? rawCategory
      : "AI Solutions";
    const budgetRange = String(body.budgetRange || DEFAULT_BUDGET_RANGE).trim();
    const timeline = String(body.timeline || DEFAULT_TIMELINE).trim();
    const details = String(body.details || "").trim();
    const locale = ["en", "sv", "zh"].includes(String(body.locale))
      ? String(body.locale)
      : "en";

    if (name.length < 2 || !email.includes("@") || details.length < 10) {
      return NextResponse.json(
        { error: "Please complete all required inquiry fields." },
        { status: 400 }
      );
    }

    // GDPR: nothing is stored or emailed without an explicit consent flag.
    if (body.consent !== true) {
      return NextResponse.json(
        { error: "Consent is required before an inquiry can be stored." },
        { status: 400 }
      );
    }

    const db = getDb();
    if (db) {
      try {
        const [inserted] = await db
          .insert(inquiries)
          .values({
            name,
            email,
            serviceCategory,
            budgetRange,
            timeline,
            details,
            status: "New",
          })
          .returning();

        // A stored row nobody opens is a lost lead — notify immediately.
        // Never let a mail failure fail the submission.
        void notifyLead({
          subject: `New project inquiry — ${name}`,
          replyTo: email,
          fields: [
            { label: "Name", value: name },
            { label: "Email", value: email },
            { label: "Service", value: serviceCategory },
            { label: "Budget", value: budgetRange },
            { label: "Timeline", value: timeline },
            { label: "Brief", value: details },
            { label: "Form language", value: locale },
            { label: "Stored in", value: "Neon Postgres + Cloud Firestore" },
          ],
        });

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
        // Fallback below if table isn't migrated yet
      }
    }

    const store = readFallbackStore();
    const item = {
      id: `inq-${Date.now()}`,
      name,
      email,
      serviceCategory,
      budgetRange,
      timeline,
      details,
      status: "New" as const,
      createdAt: new Date().toISOString(),
    };
    store.inquiries = [item, ...store.inquiries];
    writeFallbackStore(store);

    void notifyLead({
      subject: `New project inquiry (no database) — ${name}`,
      replyTo: email,
      fields: [
        { label: "Name", value: name },
        { label: "Email", value: email },
        { label: "Service", value: serviceCategory },
        { label: "Budget", value: budgetRange },
        { label: "Timeline", value: timeline },
        { label: "Brief", value: details },
        { label: "Form language", value: locale },
        { label: "Stored in", value: "Ephemeral container file — verify before relying on it" },
      ],
    });

    return NextResponse.json({ ok: true, source: "fallback", item });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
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
          .update(inquiries)
          .set({ status })
          .where(eq(inquiries.id, Number(id)));
        return NextResponse.json({ ok: true, source: "neon" });
      } catch {
        // Fallback below
      }
    }

    const store = readFallbackStore();
    store.inquiries = store.inquiries.map((item) =>
      item.id === String(id) ? { ...item, status } : item
    );
    writeFallbackStore(store);
    return NextResponse.json({ ok: true, source: "fallback" });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}
