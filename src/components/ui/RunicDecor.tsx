import React from "react";
import { cn } from "@/lib/utils";

export function RunicCircuitDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center w-full py-6 select-none overflow-hidden",
        className
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 800 36"
        fill="none"
        className="w-full max-w-4xl h-8 text-sky-400"
      >
        {/* Left circuit trace */}
        <path
          d="M20 18 H270 L292 8 H350"
          stroke="url(#iceGradLeft)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="270" cy="18" r="2.5" fill="#38BDF8" fillOpacity="0.7" />
        <circle cx="350" cy="8" r="3" stroke="#22D3EE" strokeWidth="1.3" fill="#050B14" />

        {/* Central Nordic Runic Diamond + H-Monogram Motif */}
        <path
          d="M400 3 L418 18 L400 33 L382 18 Z"
          stroke="#38BDF8"
          strokeWidth="1.4"
          fill="#0B192C"
        />
        <path
          d="M395 12 V24 M405 12 V24 M395 19 L405 16"
          stroke="#67E8F9"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="368" cy="18" r="2.2" fill="#22D3EE" />
        <circle cx="432" cy="18" r="2.2" fill="#22D3EE" />

        {/* Right circuit trace */}
        <path
          d="M450 28 H508 L530 18 H780"
          stroke="url(#iceGradRight)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="530" cy="18" r="2.5" fill="#38BDF8" fillOpacity="0.7" />
        <circle cx="450" cy="28" r="3" stroke="#22D3EE" strokeWidth="1.3" fill="#050B14" />

        <defs>
          <linearGradient id="iceGradLeft" x1="20" y1="18" x2="350" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="iceGradRight" x1="450" y1="18" x2="780" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function SectionEyebrow({
  tag,
  code,
}: {
  tag: string;
  code?: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/25 bg-[#0B192C]/80 px-3.5 py-1.5 backdrop-blur-md">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
      </span>
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-sky-300">
        {tag}
      </span>
      {code ? (
        <span className="border-l border-sky-400/25 pl-2.5 font-mono text-[10px] text-slate-400">
          {code}
        </span>
      ) : null}
    </div>
  );
}
