import { NextResponse } from "next/server";
import {
  readFallbackStore,
  writeFallbackStore,
  type StoredContribution,
} from "@/lib/server-store";

/**
 * Stripe Checkout via Stripe's REST API — no SDK dependency.
 * Requires STRIPE_SECRET_KEY in the environment.
 */

function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function siteOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "https";
  return host ? `${proto}://${host}` : "https://hatakeit.firebaseapp.com";
}

async function stripePost(path: string, form: URLSearchParams) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured.");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message || "Stripe rejected the request.");
  }
  return json;
}

async function stripeGet(path: string) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured.");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message || "Stripe rejected the request.");
  }
  return json;
}

function labelFor(record: StoredContribution): string {
  if (record.kind === "donation") return "Hatake IT — donation";
  return `Hatake IT — ${record.vehicle || "investment"} (36-month term)`;
}

export async function POST(req: Request) {
  if (!stripeConfigured()) {
    return NextResponse.json(
      {
        error: "Stripe is not configured yet.",
        detail:
          "Add STRIPE_SECRET_KEY to the environment and the checkout button starts creating live sessions.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const reference = String(body.reference || "").trim();
    const store = readFallbackStore();
    const record = store.contributions.find((entry) => entry.reference === reference);

    if (!record) {
      return NextResponse.json({ error: "Unknown contribution reference." }, { status: 404 });
    }
    if (record.kind === "ownership") {
      return NextResponse.json(
        { error: "Ownership inquiries do not take a payment." },
        { status: 400 }
      );
    }
    if (record.amountEur < 1) {
      return NextResponse.json({ error: "Amount too small for card payment." }, { status: 400 });
    }

    const origin = siteOrigin(req);
    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("success_url", `${origin}/investor?status=success&ref=${encodeURIComponent(record.reference)}&session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${origin}/investor?status=cancelled&ref=${encodeURIComponent(record.reference)}`);
    form.set("customer_email", record.email);
    form.set("metadata[reference]", record.reference);
    form.set("metadata[kind]", record.kind);
    form.set("payment_intent_data[metadata][reference]", record.reference);
    form.set("line_items[0][quantity]", "1");
    form.set("line_items[0][price_data][currency]", "eur");
    form.set(
      "line_items[0][price_data][unit_amount]",
      String(Math.round(record.amountEur * 100))
    );
    form.set("line_items[0][price_data][product_data][name]", labelFor(record));
    if (record.kind === "investment") {
      form.set(
        "line_items[0][price_data][product_data][description]",
        `Principal contribution. Matures ${new Date(record.maturityAt).toISOString().slice(0, 10)} with a 10% uplift.`
      );
    } else {
      form.set(
        "line_items[0][price_data][product_data][description]",
        "Donation to Hatake IT. Amounts are never published."
      );
    }

    const session = await stripePost("checkout/sessions", form);

    store.contributions = store.contributions.map((entry) =>
      entry.reference === record.reference
        ? { ...entry, stripeSessionId: session.id, status: "Pending" }
        : entry
    );
    writeFallbackStore(store);

    return NextResponse.json({ ok: true, url: session.url, sessionId: session.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Stripe checkout failed." },
      { status: 500 }
    );
  }
}

/** Confirm a returned Stripe session and mark the receipt paid. */
export async function GET(req: Request) {
  if (!stripeConfigured()) {
    return NextResponse.json({ error: "Stripe is not configured yet." }, { status: 503 });
  }

  try {
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("session_id");
    if (!sessionId) {
      return NextResponse.json({ error: "session_id is required." }, { status: 400 });
    }

    const session = await stripeGet(`checkout/sessions/${encodeURIComponent(sessionId)}`);
    const reference = String(session?.metadata?.reference || "");
    const store = readFallbackStore();
    const record = store.contributions.find((entry) => entry.reference === reference);

    if (!record) {
      return NextResponse.json({ error: "Receipt not found." }, { status: 404 });
    }

    if (session.payment_status === "paid" && record.status !== "Paid") {
      store.contributions = store.contributions.map((entry) =>
        entry.reference === record.reference
          ? { ...entry, status: entry.kind === "investment" ? "Paid" : "Paid" }
          : entry
      );
      if (record.kind === "donation") {
        const alreadyListed = store.donors.some(
          (donor) => donor.name === (record.anonymous ? "Anonymous supporter" : record.name)
        );
        if (!alreadyListed) {
          store.donors = [
            {
              name: record.anonymous ? "Anonymous supporter" : record.name,
              joined: new Date().toISOString().slice(0, 10),
              anonymous: record.anonymous,
            },
            ...store.donors,
          ];
        }
      }
      writeFallbackStore(store);
    }

    return NextResponse.json({
      ok: true,
      paid: session.payment_status === "paid",
      reference,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to confirm session." },
      { status: 500 }
    );
  }
}
