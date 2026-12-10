import { NextResponse } from "next/server";
import { INITIAL_STORE_PRODUCTS, type StoreOrderItem } from "@/data/store";

/**
 * Stripe Checkout for the store, via Stripe's REST API — no SDK dependency.
 * Prices are always read from the server-side catalogue, never from the
 * browser, so a tampered cart cannot change what is charged.
 */

const VAT_RATE = 0.25;

function siteOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || "https";
  return host ? `${proto}://${host}` : "https://hatakeit.firebaseapp.com";
}

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json(
      {
        error: "Card payment is not configured yet.",
        detail:
          "Add STRIPE_SECRET_KEY to the environment and this button starts creating live checkout sessions. Until then, send the order and you will get an invoice.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const requested: StoreOrderItem[] = Array.isArray(body.items) ? body.items : [];
    if (!requested.length) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const form = new URLSearchParams();
    form.set("mode", "payment");
    const origin = siteOrigin(req);
    form.set("success_url", `${origin}/store?paid=1&session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${origin}/store?cancelled=1`);
    if (body.email) form.set("customer_email", String(body.email).slice(0, 160));

    let index = 0;
    let grossTotal = 0;
    for (const line of requested) {
      const product = INITIAL_STORE_PRODUCTS.find(
        (p) => p.slug === line.productId || p.sku === line.sku
      );
      if (!product || product.stockStatus === "Out of Stock") continue;
      const quantity = Math.max(1, Math.min(99, Math.round(line.quantity) || 1));
      // Catalogue prices exclude VAT; Stripe is charged the gross amount.
      const unitGross = Math.round(product.priceSek * (1 + VAT_RATE));
      grossTotal += unitGross * quantity;

      form.set(`line_items[${index}][quantity]`, String(quantity));
      form.set(`line_items[${index}][price_data][currency]`, "sek");
      form.set(
        `line_items[${index}][price_data][unit_amount]`,
        String(unitGross * 100)
      );
      form.set(
        `line_items[${index}][price_data][product_data][name]`,
        product.name.slice(0, 120)
      );
      form.set(
        `line_items[${index}][price_data][product_data][description]`,
        `${product.sku} · incl. 25 % Swedish VAT`
      );
      index += 1;
    }

    if (index === 0) {
      return NextResponse.json(
        { error: "None of these items can be bought online right now." },
        { status: 400 }
      );
    }

    form.set("metadata[source]", "store");
    form.set("metadata[items]", requested.map((i) => i.sku).join(",").slice(0, 480));
    form.set("metadata[gross_sek]", String(grossTotal));

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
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

    return NextResponse.json({ ok: true, url: json.url, sessionId: json.id });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Stripe checkout failed.",
      },
      { status: 500 }
    );
  }
}
