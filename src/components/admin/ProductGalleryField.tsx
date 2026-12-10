"use client";

import React, { useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { uploadOrCompressImage } from "@/components/admin/ImageUploadField";

const MAX_GALLERY = 8;

/**
 * Multi-photo manager for a store product. Uploads several photos at once and
 * keeps them as an ordered gallery shown underneath the product image.
 */
export function ProductGalleryField({
  value,
  onChange,
  cover,
  onMakeCover,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  cover: string;
  onMakeCover: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const images = value.filter(Boolean);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError("");
    const next = [...images];
    try {
      for (const file of Array.from(files)) {
        if (next.length >= MAX_GALLERY) break;
        try {
          const url = await uploadOrCompressImage(file, "store");
          if (!next.includes(url)) next.push(url);
        } catch {
          // Skip files that cannot be decoded; report at the end.
        }
      }
      if (next.length === images.length) {
        setError("Those photos could not be processed. Try PNG or JPG.");
      }
      onChange(next.slice(0, MAX_GALLERY));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-sky-300">
            Product Gallery ({images.length}/{MAX_GALLERY})
          </p>
          <p className="font-mono text-[10px] text-slate-400">
            Extra photos appear as a gallery underneath the product image on /store.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-cyan-300/50 bg-sky-500/20 px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-sky-500/35">
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          <span>{busy ? "Optimizing..." : "Add Photos"}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              void handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>

      {images.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky-400/25 bg-[#050B14]/70 px-4 py-5 text-center font-mono text-[11px] text-slate-400">
          No gallery photos yet — add two or more to let buyers swipe through the
          product.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {images.map((url, index) => {
            const isCover = cover === url;
            return (
              <div
                key={`${url.slice(-24)}-${index}`}
                className="group relative overflow-hidden rounded-xl border border-sky-400/20 bg-[#050B14]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Gallery photo ${index + 1}`}
                  className="aspect-[4/3] w-full object-contain"
                />
                {isCover ? (
                  <span className="absolute left-1.5 top-1.5 rounded-full border border-cyan-300/60 bg-[#050B14]/90 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cyan-200">
                    Cover
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => onChange(images.filter((item) => item !== url))}
                  aria-label={`Remove gallery photo ${index + 1}`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/40 bg-[#050B14]/90 text-rose-200 hover:bg-rose-500/30"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                {!isCover ? (
                  <button
                    type="button"
                    onClick={() => onMakeCover(url)}
                    className="absolute inset-x-1.5 bottom-1.5 flex min-h-[30px] items-center justify-center gap-1 rounded-lg border border-sky-400/30 bg-[#050B14]/90 font-mono text-[9px] uppercase tracking-wider text-sky-200 hover:border-cyan-300 hover:text-white"
                  >
                    <Star className="h-3 w-3" /> Set cover
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {error ? (
        <p className="font-mono text-[11px] text-rose-300">{error}</p>
      ) : null}
    </div>
  );
}

export default ProductGalleryField;
