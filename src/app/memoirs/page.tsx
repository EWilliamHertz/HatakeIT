import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Gamepad2 } from "lucide-react";
import { BOOK } from "@/data/memoirs";
import { BookstoreDirectory } from "@/components/memoirs/BookstoreDirectory";
import { BookTeaserButton, BookTeaserProvider } from "@/components/memoirs/BookTeaser";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";

export const metadata: Metadata = {
  title: `${BOOK.title} — ${BOOK.author}`,
  description: `“${BOOK.publisherBlurb}” ${BOOK.title} by ${BOOK.author} (${BOOK.legalName}). ${BOOK.edition}, ${BOOK.pages} pages. Where to buy in Sweden, the US, the UK, Germany, Denmark, Norway and the Netherlands.`,
  alternates: { canonical: "/memoirs" },
  openGraph: {
    title: `${BOOK.title} — ${BOOK.author}`,
    description: BOOK.publisherBlurb,
    type: "book",
    images: ["/images/memoirs/cover.jpeg"],
  },
};

const SPECS = [
  { label: "Author", value: `${BOOK.author} (${BOOK.legalName})` },
  { label: "Edition", value: `${BOOK.edition} · ${BOOK.year}` },
  { label: "Length", value: `${BOOK.pages} pages` },
  { label: "ISBN-13", value: BOOK.isbn13 },
];

export default function MemoirsPage() {
  return (
    <BookTeaserProvider>
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
      {/* Hero */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-sky-400/25 bg-[#050B14] shadow-ice-lg lg:max-w-none">
            <Image
              src="/images/memoirs/cover.jpeg"
              alt={`${BOOK.title} — book cover`}
              width={880}
              height={1360}
              sizes="(max-width: 1024px) 300px, 320px"
              className="h-auto w-full object-cover"
              priority
            />
          </div>
        </div>

        <div className="lg:col-span-8">
          <SectionEyebrow tag="Hatake Hugo" code="Autofiction" />

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight metallic-heading sm:text-5xl">
            {BOOK.title}
          </h1>

          <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-sky-300/90">
            {BOOK.author} · {BOOK.legalName} · Ystad, Skåne
          </p>

          {/* Quoted publisher wording, attributed as such */}
          <figure className="mt-6 rounded-xl border border-sky-400/20 bg-[#0B192C]/70 p-4 sm:p-5">
            <blockquote className="border-l-2 border-cyan-300/60 pl-3.5 text-sm leading-relaxed text-slate-200 italic sm:text-base">
              &ldquo;{BOOK.publisherBlurb}&rdquo;
            </blockquote>
            <figcaption className="mt-2.5 pl-3.5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              From the publishing company
            </figcaption>
          </figure>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SPECS.map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3"
              >
                <dt className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
                  {spec.label}
                </dt>
                <dd className="mt-1 text-[11px] font-medium leading-snug text-slate-200 sm:text-xs">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="#where-to-buy"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 py-3 text-sm font-semibold text-white shadow-ice-sm transition-all hover:shadow-ice-md"
            >
              <BookOpen className="h-4 w-4" />
              <span>Where to buy the book</span>
            </a>
            <BookTeaserButton className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sky-400/25 bg-[#0B192C]/70 px-6 py-3 font-mono text-xs text-sky-200 transition-colors hover:border-cyan-300/60 hover:text-white">
              <Gamepad2 className="h-4 w-4" />
              <span>Open the book teaser</span>
            </BookTeaserButton>
          </div>
        </div>
      </section>

      <RunicCircuitDivider className="my-10" />

      {/* Truth vs dramatisation — stated plainly, not buried */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            True, with some facts altered
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300/90 sm:text-base">
            <p>
              The majority of this story is true. It happened in Ystad and
              afterwards, to the people named in it, in the order described.
            </p>
            <p>
              Some facts have been altered to dramatize the book: names, details
              and chronology are adjusted where the narrative needed it. This is
              autofiction — an autobiographical account told as a story, not a
              transcript, a case file or a legal record.
            </p>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-4 sm:p-5">
            <h3 className="font-mono text-[11px] uppercase tracking-widest text-amber-200">
              How to read the label
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-amber-100/90 sm:text-sm">
              &ldquo;Based on a true story&rdquo; usually means the opposite of
              what readers assume. Here it means what it says: the substance is
              lived experience, the specifics are shaped for the page.
            </p>
          </div>
        </aside>
      </section>

      <RunicCircuitDivider className="my-10" />

      {/* Where to buy */}
      <section id="where-to-buy" className="scroll-mt-24 space-y-5">
        <div className="max-w-3xl space-y-2">
          <SectionEyebrow tag="Order the book" code="21 RETAILERS" />
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            Where to buy
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
            Available as paperback (and ebook where the retailer offers it) in
            Sweden, the United States, the United Kingdom, Germany, Denmark,
            Norway and the Netherlands — plus international booksellers that
            ship worldwide. Filter by country to see the local stores.
          </p>
        </div>

        <BookstoreDirectory />
      </section>

      {/* Closing */}
      <section className="nordic-card metallic-sheen mt-8 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              The memoir is also playable
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300/90">
              A playable prologue retells the first chapters right here — the
              schoolyard at Östra Skolan, the walk along Norra Promenaden, the
              first syndicate. The full literary work is the book itself.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
            <BookTeaserButton className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-sky-500/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500/35">
              <span>Enter the game</span>
              <ArrowRight className="h-4 w-4 text-cyan-300" />
            </BookTeaserButton>
            <Link
              href="/portfolio"
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-sky-400/25 bg-[#0B192C]/70 px-5 py-2.5 font-mono text-xs text-sky-200 hover:border-cyan-300/60 hover:text-white"
            >
              See the build
            </Link>
          </div>
        </div>
      </section>
    </div>
    </BookTeaserProvider>
  );
}
