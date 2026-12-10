import type { Metadata } from "next";
import Link from "next/link";
import { SectionEyebrow } from "@/components/ui/RunicDecor";

export const metadata: Metadata = {
  title: "Privacy & data",
  description:
    "What Hatake IT collects when you submit an inquiry, place an order or browse the site, where it is stored, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "What this site collects",
    body: (
      <>
        <p>
          <strong className="text-white">If you send a project inquiry:</strong>{" "}
          your name or company, work email, service category, budget range,
          timeline and the brief you write. That is everything the form has
          fields for — there are no hidden fields and no tracking pixels on the
          form itself.
        </p>
        <p>
          <strong className="text-white">If you submit feedback:</strong> a
          1–5 rating, an optional project reference, a category and your message.
          Feedback does not ask for your name or email.
        </p>
        <p>
          <strong className="text-white">If you place a store order:</strong>{" "}
          name, email, company (optional), delivery notes and the items ordered.
        </p>
        <p>
          <strong className="text-white">If you browse:</strong> aggregate usage
          analytics (pages viewed, referrer, device class) through Google
          Analytics for Firebase. No advertising identifiers are collected and no
          data is sold.
        </p>
      </>
    ),
  },
  {
    title: "Where it is stored",
    body: (
      <>
        <p>
          Form submissions are written to <strong className="text-white">Google
          Cloud Firestore</strong> and, where configured, to a{" "}
          <strong className="text-white">Neon Serverless PostgreSQL</strong>{" "}
          database in the EU. Store orders are stored the same way. Application
          hosting runs on Google Cloud (region europe-west4).
        </p>
        <p>
          Card payments are processed by <strong className="text-white">Stripe</strong>.
          Card numbers never reach this server — Stripe returns a session and a
          status, nothing more.
        </p>
        <p>
          Lead notifications are delivered by email to{" "}
          <a className="text-cyan-300 underline decoration-cyan-300/40" href="mailto:hello@hatake.it">
            hello@hatake.it
          </a>{" "}
          so a brief is never left unread.
        </p>
      </>
    ),
  },
  {
    title: "How long it is kept",
    body: (
      <p>
        Inquiry briefs are kept while a project is being discussed and for up to
        24 months afterwards, so a returning conversation has its history.
        Accounting records for paid orders are kept for the period Swedish
        bookkeeping law requires. Ask for deletion at any time and anything not
        under a legal retention duty is removed.
      </p>
    ),
  },
  {
    title: "Your rights",
    body: (
      <>
        <p>
          Under the GDPR you can request a copy of your data, correct it, have it
          deleted, object to processing, or ask for it in a portable format.
          Write to{" "}
          <a className="text-cyan-300 underline decoration-cyan-300/40" href="mailto:hello@hatake.it">
            hello@hatake.it
          </a>{" "}
          and you will get an answer within 30 days. If you believe the handling
          is wrong you can complain to Integritetsskyddsmyndigheten (IMY).
        </p>
        <p className="text-slate-400">
          Controller: Hatake IT, Sweden. Contact:{" "}
          <a className="text-cyan-300 underline decoration-cyan-300/40" href="mailto:hello@hatake.it">
            hello@hatake.it
          </a>
          .
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <SectionEyebrow tag="Privacy" code="GDPR" />
      <h1 className="mt-4 font-display text-3xl font-bold metallic-heading sm:text-4xl">
        What happens to what you send
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-300/90 sm:text-base">
        Written to describe exactly what the code on this site does — not a
        template. Last updated December 2026.
      </p>

      <div className="mt-8 space-y-5">
        {SECTIONS.map((section) => (
          <section key={section.title} className="nordic-card p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-white">
              {section.title}
            </h2>
            <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-300/90">
              {section.body}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/inquire"
          className="inline-flex min-h-[46px] items-center rounded-xl border border-cyan-300/50 bg-sky-500/20 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Start a project
        </Link>
        <a
          href="mailto:hello@hatake.it"
          className="inline-flex min-h-[46px] items-center rounded-xl border border-sky-400/25 bg-[#0B192C]/70 px-5 py-2.5 font-mono text-xs text-sky-200"
        >
          hello@hatake.it
        </a>
      </div>
    </div>
  );
}
