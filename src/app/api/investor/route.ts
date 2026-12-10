import { NextResponse } from "next/server";
import {
  DONOR_WALL,
  MIN_DONATION_EUR,
  MIN_INVESTMENT_EUR,
  INVESTMENT_VEHICLES,
  type ContributionKind,
} from "@/data/investor";
import {
  buildContributionRecord,
  readFallbackStore,
  writeFallbackStore,
} from "@/lib/server-store";

const KINDS: ContributionKind[] = ["investment", "donation", "ownership"];

/** Public donor wall — names only, never amounts. */
export async function GET() {
  const store = readFallbackStore();
  const paidDonors = store.contributions
    .filter((entry) => entry.kind === "donation" && entry.status === "Paid")
    .map((entry) => ({
      name: entry.anonymous ? "Anonymous supporter" : entry.name || "Supporter",
      joined: entry.createdAt.slice(0, 10),
      anonymous: entry.anonymous,
    }));

  const merged = [...paidDonors, ...(store.donors.length ? store.donors : DONOR_WALL)]
    .sort((a, b) => (a.joined < b.joined ? 1 : -1));

  return NextResponse.json({
    donors: merged,
    donorCount: merged.length,
    // Deliberately no totals: every donation is treated equally.
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const kind = String(body.kind || "donation") as ContributionKind;
    if (!KINDS.includes(kind)) {
      return NextResponse.json({ error: "Unknown contribution type." }, { status: 400 });
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const vehicle = String(body.vehicle || "").trim().slice(0, 120);
    const message = String(body.message || "").trim().slice(0, 2000);
    const anonymous = Boolean(body.anonymous);
    const acceptedTerms = Boolean(body.acceptedTerms);
    const amountEur = Number(body.amountEur);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email is required for the receipt." }, { status: 400 });
    }
    if (!acceptedTerms) {
      return NextResponse.json(
        { error: "The investor terms must be accepted before a contribution is recorded." },
        { status: 400 }
      );
    }
    if (kind !== "ownership" && (!Number.isFinite(amountEur) || amountEur <= 0)) {
      return NextResponse.json({ error: "Enter a valid amount." }, { status: 400 });
    }
    if (kind === "investment" && amountEur < MIN_INVESTMENT_EUR) {
      return NextResponse.json(
        { error: `The minimum investment is €${MIN_INVESTMENT_EUR}.` },
        { status: 400 }
      );
    }
    if (kind === "donation" && amountEur < MIN_DONATION_EUR) {
      return NextResponse.json(
        { error: `The minimum donation is €${MIN_DONATION_EUR}.` },
        { status: 400 }
      );
    }
    if (kind === "investment" && amountEur > 250_000) {
      return NextResponse.json(
        { error: "Contributions above €250,000 are arranged directly with the founder." },
        { status: 400 }
      );
    }
    if (kind === "investment" && !INVESTMENT_VEHICLES.some((v) => v.name === vehicle)) {
      return NextResponse.json({ error: "Select a valid investment vehicle." }, { status: 400 });
    }
    if (kind !== "donation" && !name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const record = buildContributionRecord({
      kind,
      name: name || (anonymous ? "Anonymous supporter" : "Supporter"),
      email,
      amountEur: kind === "ownership" ? 0 : amountEur,
      vehicle: kind === "ownership" ? vehicle || "Ownership inquiry" : vehicle,
      anonymous: kind === "donation" ? anonymous : false,
      message,
    });

    const store = readFallbackStore();
    store.contributions = [record, ...store.contributions];

    // A paid donation is added to the donor wall once Stripe confirms it. If
    // Stripe is not configured yet, the record stays as an unpaid pledge.
    writeFallbackStore(store);

    return NextResponse.json({
      ok: true,
      reference: record.reference,
      receipt: {
        reference: record.reference,
        kind: record.kind,
        name: record.name,
        email: record.email,
        amountEur: record.amountEur,
        vehicle: record.vehicle,
        anonymous: record.anonymous,
        status: record.status,
        createdAt: record.createdAt,
        maturityAt: record.maturityAt,
        payoutEur: record.payoutEur,
      },
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    });
  } catch {
    return NextResponse.json({ error: "Unable to record this contribution." }, { status: 500 });
  }
}
