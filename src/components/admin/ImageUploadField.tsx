"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon, Link2 } from "lucide-react";
import { auth, uploadImageToFirebaseStorage } from "@/lib/firebase";

/**
 * Compresses an uploaded image file client-side to a crisp WebP/JPEG data URL
 * (max 1200px wide, typically 40–110 KB) so it persists reliably in Cloud Firestore,
 * Neon DB, and API JSON payloads without external storage CORS issues.
 */
export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (PNG, JPG, WebP, or GIF).");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Unsupported or corrupted image."));
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas compression unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL("image/webp", 0.82);
        if (!dataUrl.startsWith("data:image/webp") || dataUrl.length > 360000) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        }
        if (dataUrl.length > 390000) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.62);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadOrCompressImage(
  file: File,
  folder: "store" | "portfolio"
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (PNG, JPG, WebP, or GIF).");
  }
  if (auth.currentUser) {
    try {
      return await uploadImageToFirebaseStorage(file, folder);
    } catch {
      // Fall back to compressed data URL if Storage bucket rules/API are not enabled
    }
  }
  return compressImageFile(file);
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "store",
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: "store" | "portfolio";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setProcessing(true);
    try {
      const uploadedUrl = await uploadOrCompressImage(file, folder);
      onChange(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <label className="block font-mono text-xs text-sky-300">{label}</label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        {/* Dropzone / File Picker */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`sm:col-span-8 flex flex-col justify-between gap-3 rounded-xl border border-dashed p-4 transition-colors ${
            dragOver
              ? "border-cyan-300 bg-sky-500/20"
              : "border-sky-400/30 bg-[#050B14]/85"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-400/25 bg-[#0B192C] text-cyan-300">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-medium text-white">
                  {processing
                    ? "Compressing photo..."
                    : "Drag & drop or choose a photo"}
                </p>
                <p className="font-mono text-[10px] text-slate-400">
                  PNG, JPG, WebP — auto-optimized for fast loading
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={() => inputRef.current?.click()}
              className="rounded-lg border border-cyan-300/50 bg-sky-500/20 px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-sky-500/35"
            >
              Choose Photo
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {/* Optional Direct Image URL Input */}
          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={value.startsWith("data:image/") ? "" : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Or paste an https:// image URL..."
              className="min-h-[38px] w-full rounded-lg border border-sky-400/20 bg-[#0B192C]/80 pl-9 pr-3 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
            />
          </div>

          {error ? (
            <p className="font-mono text-[11px] text-rose-300">{error}</p>
          ) : null}
        </div>

        {/* Live Photo Preview */}
        <div className="sm:col-span-4 relative flex min-h-[116px] items-center justify-center overflow-hidden rounded-xl border border-sky-400/25 bg-[#050B14]">
          {value ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt="Uploaded preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Remove photo"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/40 bg-[#050B14]/90 text-rose-200 hover:bg-rose-500/30"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-slate-500">
              <ImageIcon className="h-6 w-6" />
              <span className="font-mono text-[10px]">No photo yet</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
