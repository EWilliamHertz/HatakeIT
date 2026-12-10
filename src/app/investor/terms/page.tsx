import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { SectionEyebrow } from "@/components/ui/RunicDecor";
import {
  MIN_DONATION_EUR,
  MIN_INVESTMENT_EUR,
  TERM_MONTHS,
  UPLIFT_RATE,
  formatEur,
} from "@/data/investor";

export const metadata = {
  title: "Investor & Donation Terms",
  description:
    "The binding terms for Hatake IT investments, donations and ownership inquiries, including the per-contribution 36-month term.",
};

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "parties",
    title: "1. Parties and scope",
    body: (
      <>
        <p>
          These terms govern every contribution made through the Hatake IT
          investor page — investments, donations and ownership inquiries — by
          the person or entity named on the receipt (“you”) to Hatake IT /
          Hatake Hugo, Sweden (“Hatake IT”, “we”, “us”).
        </p>
        <p>
          By submitting a contribution you confirm that you are at least 18
          years old, that you are acting for yourself or for an entity you are
          authorised to bind, and that you accept these terms in full.
        </p>
      </>
    ),
  },
  {
    id: "mechanics",
    title: "2. Investment mechanics: one contribution, one clock",
    body: (
      <>
        <p>
          An investment has a term of {TERM_MONTHS} months from the date the
          payment is received. On maturity, the contribution is repaid with an
          uplift of {Math.round(UPLIFT_RATE * 100)}% of that contribution&apos;s
          own principal.
        </p>
        <p className="rounded-lg border border-sky-400/20 bg-[#050B14]/70 p-3">
          <strong>The term and the uplift are calculated per contribution.</strong>{" "}
          Contributions are never combined, averaged, transferred or back-dated
          to create a more favourable maturity date.
        </p>
        <p>
          <strong>Worked example (the rule this programme exists to prevent):</strong>{" "}
          you invest {formatEur(50)} on 1 January 2026. You invest a further{" "}
          {formatEur(5000)} on 1 November 2028. The first contribution matures on
          1 January 2029 and pays {formatEur(55)}. The second contribution
          matures on 1 November 2031 and pays {formatEur(5500)}. You do not
          receive {formatEur((5000 + 50) * 1.1)} on 1 January 2029.
        </p>
        <p>
          If you make several contributions, each appears on your receipt list
          with its own maturity date. We do not offer compounding, interest on
          the uplift, or partial early redemption. The uplift is a contractual
          premium, not a bank interest rate.
        </p>
        <p>
          The minimum investment is {formatEur(MIN_INVESTMENT_EUR)}. Investments
          above {formatEur(250000)} are arranged directly with the founder and
          are not accepted through the public form.
        </p>
      </>
    ),
  },
  {
    id: "payment",
    title: "3. Payments, Stripe and receipts",
    body: (
      <>
        <p>
          Card payments are processed by Stripe. Hatake IT never receives or
          stores your full card details. A contribution becomes effective only
          when Stripe confirms the payment; a recorded pledge that is not paid
          has no maturity date and no uplift.
        </p>
        <p>
          Every accepted contribution receives a receipt containing a unique
          reference, the amount, the contribution type, the vehicle (for
          investments), the date, and — for investments — the individual
          maturity date and the payout due at maturity. Keep this reference: it
          is how the contribution is identified in every later conversation.
        </p>
        <p>
          If a payment is reversed, charged back or made in error, the
          contribution is cancelled and any receipt issued for it becomes void.
        </p>
      </>
    ),
  },
  {
    id: "funds",
    title: "4. What the funds are used for",
    body: (
      <>
        <p>
          Capital is pooled into Hatake IT&apos;s operating and project
          companies and used to fund, among other things:
        </p>
        <ul>
          <li>physical hardware, AI hardware and server halls / colocation;</li>
          <li>
            the HatakeTCG enterprise — the .eu portal, the .shop storefronts
            (B2B and B2C) and the .social collector network;
          </li>
          <li>
            purchase of sealed TCG products, GlimmerFall booster boxes, starter
            decks, merchandise and packaging;
          </li>
          <li>print runs, warehousing and fulfilment;</li>
          <li>employee salaries and contractor fees for these projects;</li>
          <li>a small liquidity reserve.</li>
        </ul>
        <p>
          The allocation shown on the investor page is the intended split, not a
          guarantee that a specific euro buys a specific item. We may reallocate
          funds between projects where that protects the whole.
        </p>
      </>
    ),
  },
  {
    id: "maturity",
    title: "5. Maturity, payout and defaults",
    body: (
      <>
        <p>
          On maturity we contact you at the email on the receipt to arrange
          repayment of principal plus the {Math.round(UPLIFT_RATE * 100)}%
          uplift. Payout is made to the account you designate, subject to
          identity verification where required by anti-money-laundering rules.
        </p>
        <p>
          If Hatake IT cannot pay at maturity, we will tell you in writing,
          explain the position, and agree a revised schedule. Nothing in these
          terms creates a security interest, a pledge of specific assets, or a
          right to force a sale of company assets. Your contribution is
          unsecured.
        </p>
        <p>
          You may not withdraw a contribution before maturity. Early repayment
          is at Hatake IT&apos;s sole discretion and does not carry the uplift.
        </p>
      </>
    ),
  },
  {
    id: "donations",
    title: "6. Donations",
    body: (
      <>
        <p>
          A donation is support, not an investment. It carries no term, no
          uplift, no repayment and no ownership. The minimum donation is{" "}
          {formatEur(MIN_DONATION_EUR)}.
        </p>
        <p>
          <strong>All donations are treated equally.</strong> We never publish,
          rank, compare or hint at the amount of any donation — not on the donor
          wall, not in marketing, not in conversation. The donor wall shows a
          name (or “Anonymous supporter”) and the month the donation was
          recorded, nothing else.
        </p>
        <p>
          If you choose anonymity, we record the donation as anonymous, list it
          as “Anonymous supporter”, and do not publish your name anywhere. Your
          email is kept only for the receipt and for accounting.
        </p>
        <p>
          Donations are non-refundable once paid, because the funds are
          immediately committed to the projects described above.
        </p>
      </>
    ),
  },
  {
    id: "ownership",
    title: "7. Ownership inquiries",
    body: (
      <>
        <p>
          You can ask about a percentage of a specific project or of a company
          in the Hatake IT group. An inquiry is not an offer, not a reservation
          and not a binding commitment by either side.
        </p>
        <p>
          Any participation is documented in a separate written agreement signed
          by both parties, which will set out the entity, the percentage, the
          valuation, information rights, dilution, exit mechanics and governing
          law. No money changes hands for ownership before that agreement
          exists.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "8. Eligibility, identity checks and taxes",
    body: (
      <>
        <p>
          We may decline or cancel any contribution at our discretion, including
          where identity or source-of-funds checks cannot be completed, where
          the contribution would breach sanctions or AML rules, or where it
          would require a public prospectus we do not have.
        </p>
        <p>
          You are responsible for your own tax treatment and for declaring any
          uplift or gain in your jurisdiction. Hatake IT does not provide tax,
          legal or investment advice.
        </p>
      </>
    ),
  },
  {
    id: "risk",
    title: "9. Risk disclosure",
    body: (
      <>
        <p>
          <strong>Capital is at risk.</strong> Hatake IT is an early-stage
          studio. Trading-card print runs, hardware purchases and platform
          launches can be delayed, damaged or sold below expectation. Past
          delivery of a platform is not a promise of future revenue.
        </p>
        <p>
          The {Math.round(UPLIFT_RATE * 100)}% uplift is a contractual promise
          backed by the studio&apos;s ability to pay, not by a deposit guarantee,
          an insurer or a public authority. Invest only money you can afford to
          have tied up for {TERM_MONTHS} months.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "10. Data, records and retention",
    body: (
      <>
        <p>
          We keep the minimum needed to issue receipts, meet bookkeeping law and
          answer you: name, email, amount, currency, vehicle, reference, payment
          status and dates. Card data stays with Stripe. Donation amounts are
          never exposed through any public API — the public donor endpoint
          returns names and dates only.
        </p>
        <p>
          Records are retained for the period required by Swedish bookkeeping
          law. You can ask for a copy of your own records at any time.
        </p>
      </>
    ),
  },
  {
    id: "general",
    title: "11. General",
    body: (
      <>
        <p>
          These terms, the receipt and any signed ownership agreement are the
          whole agreement on this subject. If a provision is invalid, the rest
          stands. We may update these terms for future contributions; the terms
          in force when your payment was received govern that contribution.
        </p>
        <p>
          Swedish law governs these terms, with the courts of Sweden as the
          forum, without prejudice to mandatory consumer protections.
        </p>
        <p>
          Questions, corrections or a copy of your receipt:{" "}
          <a href="mailto:hello@hatake.it" className="text-cyan-300 underline decoration-cyan-300/40">
            hello@hatake.it
          </a>
          .
        </p>
      </>
    ),
  },
];

export default function InvestorTermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:px-8">
      <Link
        href="/investor"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to investor page
      </Link>

      <div className="mt-5 space-y-3">
        <SectionEyebrow tag="Binding Terms" code="VERSION 1.0 · 2026-12-09" />
        <h1 className="font-display text-3xl font-bold metallic-heading sm:text-4xl">
          Investor &amp; Donation Terms
        </h1>
        <p className="text-sm leading-relaxed text-slate-300/90">
          Plain language, but binding. The rule that matters most: every
          contribution has its own {TERM_MONTHS}-month clock and its own{" "}
          {Math.round(UPLIFT_RATE * 100)}% uplift, and contributions are never
          merged to game that clock.
        </p>
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#F2A900]/30 bg-[#F2A900]/5 p-3.5 text-[11px] leading-relaxed text-[#F2C24A]">
        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Effective 9 December 2026. These terms apply to contributions made
          through hatake.it/investor. Review them with your own adviser before
          committing capital.
        </span>
      </div>

      <nav
        aria-label="Terms sections"
        className="mt-5 flex flex-wrap gap-1.5 rounded-xl border border-sky-400/15 bg-[#0B192C]/50 p-2.5"
      >
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="rounded-lg border border-sky-400/15 bg-[#050B14]/70 px-2.5 py-1 font-mono text-[10px] text-slate-300 hover:border-cyan-300/50 hover:text-white"
          >
            {section.title.split(".")[0]} · {section.title.split(".").slice(1).join(".").trim()}
          </a>
        ))}
      </nav>

      <div className="mt-6 space-y-6">
        {SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24 nordic-card p-4 sm:p-6">
            <h2 className="font-display text-base font-bold text-white sm:text-lg">
              {section.title}
            </h2>
            <div className="mt-2 space-y-2.5 text-[12px] leading-relaxed text-slate-300/90 sm:text-sm [&_li]:ml-4 [&_li]:list-disc [&_ul]:space-y-1">
              {section.body}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-6 flex items-start gap-2 text-[10px] leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Hatake IT — Nordic Technology, Sweden. Contributions are voluntary and
          are not a public offering of securities. This page is the operative
          summary of the programme and should be read with the receipt issued
          for each contribution.
        </span>
      </div>
    </div>
  );
}
