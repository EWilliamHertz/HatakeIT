import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Headphones } from "lucide-react";
import { FounderMemo } from "@/components/ui/FounderMemo";
import { SectionEyebrow, RunicCircuitDivider } from "@/components/ui/RunicDecor";

export const metadata: Metadata = {
  title: "Founder Voice Memo",
  description:
    "Five recorded parts from Ernst-William Hertz, founder of Hatake IT — childhood, the years he does not romanticise, recovery, and what the studio is building now.",
  alternates: { canonical: "/memo" },
};

export default function FounderMemoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-300 transition-colors hover:text-cyan-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>

      <div className="mt-6 space-y-3">
        <SectionEyebrow tag="Founder Voice Memo" code="PAST · PRESENT · FUTURE" />
        <h1 className="font-display text-3xl font-bold metallic-heading sm:text-4xl">
          The story in my own voice.
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-300/85 sm:text-base">
          Five recorded parts — childhood and Magic: The Gathering, the years he
          does not romanticise, recovery, and what Hatake IT is building now.
          Each part queues the next automatically, and the player can be pinned
          to follow you across every page.
        </p>
      </div>

      <div className="mt-7">
        <FounderMemo />
      </div>

      <RunicCircuitDivider className="my-8" />

      <p className="flex items-start gap-2 rounded-xl border border-sky-400/15 bg-[#050B14]/70 px-4 py-3 text-[11px] leading-relaxed text-slate-400">
        <Headphones className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
        All five recordings stream from Firebase Storage. The transcript sits
        beside the player, and every part continues into the next without
        another tap.
      </p>
    </div>
  );
}
