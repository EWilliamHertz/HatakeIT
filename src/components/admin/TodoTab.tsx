"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardList,
  Globe2,
  Languages,
  Loader2,
  Plus,
  Trash2,
  CheckCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  createStudioTodo,
  deleteStudioTodo,
  subscribeStudioTodos,
  translateStudioNote,
  updateStudioTodo,
  type StudioTodoInput,
} from "@/lib/firebase";
import {
  TODO_CATEGORIES,
  type StudioTodo,
  type TodoCategory,
} from "@/data/studio-todos";

const EMPTY_FORM = {
  text: "",
  category: "To do" as TodoCategory,
  published: true,
  sv: "",
  zh: "",
  translatedWith: "",
};

export function TodoTab({ isFirebaseAuthed }: { isFirebaseAuthed: boolean }) {
  const [items, setItems] = useState<StudioTodo[]>([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [translating, setTranslating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isFirebaseAuthed) return;
    const unsubscribe = subscribeStudioTodos(
      setItems,
      (err) => setError(err.message)
    );
    return () => unsubscribe();
  }, [isFirebaseAuthed]);

  async function handleTranslate() {
    setError("");
    setMessage("");
    if (!form.text.trim()) {
      setError("Write the English note first — it is the source text.");
      return;
    }
    setTranslating(true);
    try {
      const result = await translateStudioNote(form.text);
      setForm((prev) => ({
        ...prev,
        sv: result.sv,
        zh: result.zh,
        translatedWith: result.model,
      }));
      setMessage(`Translated with ${result.model}. Read it before publishing.`);
    } catch (err) {
      setError(
        `Gemini translation failed: ${
          err instanceof Error ? err.message : "unknown error"
        }. Enable Firebase AI Logic for the hatakeit project, or type the translations by hand.`
      );
    } finally {
      setTranslating(false);
    }
  }

  async function handleSave() {
    setError("");
    setMessage("");
    if (form.text.trim().length < 4) {
      setError("The note needs at least 4 characters.");
      return;
    }
    const payload: StudioTodoInput = {
      text: form.text,
      category: form.category,
      published: form.published,
      status: "open",
      translations: { sv: form.sv, zh: form.zh },
      translatedWith: form.translatedWith,
    };
    setSaving(true);
    try {
      await createStudioTodo(payload);
      setForm({ ...EMPTY_FORM });
      setMessage("Published to the footer studio board.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the note.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(item: StudioTodo) {
    setError("");
    try {
      await updateStudioTodo(item.id, {
        text: item.text,
        category: item.category,
        published: !item.published,
        status: item.status,
        translations: item.translations,
        translatedWith: item.translatedWith,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the note.");
    }
  }

  async function toggleDone(item: StudioTodo) {
    setError("");
    try {
      await updateStudioTodo(item.id, {
        text: item.text,
        category: item.category,
        published: item.published,
        status: item.status === "done" ? "open" : "done",
        translations: item.translations,
        translatedWith: item.translatedWith,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the note.");
    }
  }

  async function retranslate(item: StudioTodo) {
    setError("");
    setMessage("");
    try {
      const result = await translateStudioNote(item.text);
      await updateStudioTodo(item.id, {
        text: item.text,
        category: item.category,
        published: item.published,
        status: item.status,
        translations: { sv: result.sv, zh: result.zh },
        translatedWith: result.model,
      });
      setMessage(`Retranslated “${item.text.slice(0, 40)}…” with ${result.model}.`);
    } catch (err) {
      setError(
        `Gemini translation failed: ${
          err instanceof Error ? err.message : "unknown error"
        }.`
      );
    }
  }

  async function remove(item: StudioTodo) {
    setError("");
    try {
      await deleteStudioTodo(item.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the note.");
    }
  }

  const inputClass =
    "mt-1.5 min-h-[46px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="nordic-card space-y-5 p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-cyan-300" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
            Footer studio board
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-slate-400">
          Write in English. Swedish and Chinese are produced by Gemini through
          Firebase AI Logic and stored with the note, so the public page never
          needs an API key or a model call. Published notes appear on the
          public board at{" "}
          <a
            href="/board"
            target="_blank"
            rel="noreferrer"
            className="text-cyan-300 underline decoration-cyan-300/40 underline-offset-2 hover:text-white"
          >
            /board
          </a>
          .
        </p>

        {!isFirebaseAuthed ? (
          <div className="rounded-xl border border-[#F2A900]/35 bg-[#F2A900]/10 px-4 py-3 text-xs leading-relaxed text-[#F7DA8A]">
            Sign in with Firebase (Google or email) to read and write the board.
            The .env admin session can open this tab but Firestore rules only
            accept real Firebase identities.
          </div>
        ) : null}

        {error ? (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-xs leading-relaxed text-emerald-200">
            {message}
          </div>
        ) : null}

        <div>
          <label className="block font-mono text-xs text-sky-300">
            Note (English — the original) *
          </label>
          <textarea
            rows={3}
            maxLength={280}
            value={form.text}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, text: e.target.value }))
            }
            placeholder="e.g. Publish the first client case study with numbers the client approved."
            className="mt-1.5 w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 p-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
          />
          <span className="mt-1 block font-mono text-[10px] text-slate-500">
            {form.text.length}/280
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  category: e.target.value as TodoCategory,
                }))
              }
              className={inputClass}
            >
              {TODO_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-mono text-xs text-sky-300">
              Visibility
            </label>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, published: !prev.published }))
              }
              className={`mt-1.5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors ${
                form.published
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-sky-400/20 bg-[#050B14]/80 text-slate-400"
              }`}
            >
              {form.published ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
              {form.published ? "Public" : "Draft"}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleTranslate}
            disabled={translating}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-[#050B14] px-5 text-xs font-semibold uppercase tracking-wider text-cyan-200 transition-colors hover:border-cyan-300 hover:text-white disabled:opacity-50"
          >
            {translating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Languages className="h-4 w-4" />
            )}
            {translating ? "Translating…" : "Translate with Gemini"}
          </button>
        </div>

        {form.sv || form.zh ? (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-sky-400/15 bg-[#050B14]/60 p-4 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <Globe2 className="h-3 w-3" /> Svenska
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={form.sv}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sv: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#050B14] p-3 text-xs text-slate-200 focus:border-cyan-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <Globe2 className="h-3 w-3" /> 中文
              </label>
              <textarea
                rows={3}
                maxLength={600}
                value={form.zh}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, zh: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#050B14] p-3 text-xs text-slate-200 focus:border-cyan-300 focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/30 px-6 text-sm font-semibold text-white shadow-ice-sm transition-all hover:shadow-ice-md disabled:opacity-50 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Publishing…" : "Publish to studio board"}
        </button>
      </div>

      <div className="space-y-3">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
          On the board ({items.length})
        </h3>
        {items.length === 0 ? (
          <p className="rounded-xl border border-sky-400/15 bg-[#0B192C]/50 p-4 text-xs text-slate-400">
            Nothing published yet. Until the first note is added, the footer
            shows the built-in starter list.
          </p>
        ) : null}
        <ul className="space-y-2.5">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-sky-400/15 bg-[#0B192C]/55 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-sky-400/25 bg-[#050B14] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-sky-300">
                  {item.category}
                </span>
                <span
                  className={`font-mono text-[10px] uppercase ${
                    item.published ? "text-emerald-300" : "text-slate-500"
                  }`}
                >
                  {item.published ? "public" : "draft"}
                </span>
                <span className="font-mono text-[10px] uppercase text-slate-500">
                  {item.status}
                </span>
                {item.translatedWith ? (
                  <span className="font-mono text-[10px] text-slate-500">
                    {item.translatedWith}
                  </span>
                ) : null}
              </div>
              <p
                className={`mt-2 text-sm ${
                  item.status === "done"
                    ? "text-slate-500 line-through"
                    : "text-slate-200"
                }`}
              >
                {item.text}
              </p>
              {item.translations.sv ? (
                <p className="mt-1 text-xs text-slate-400">
                  SV: {item.translations.sv}
                </p>
              ) : null}
              {item.translations.zh ? (
                <p className="mt-0.5 text-xs text-slate-400">
                  中文: {item.translations.zh}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => togglePublished(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14] px-3 font-mono text-[11px] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  {item.published ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {item.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleDone(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14] px-3 font-mono text-[11px] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {item.status === "done" ? "Reopen" : "Mark done"}
                </button>
                <button
                  type="button"
                  onClick={() => retranslate(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-400/25 bg-[#050B14] px-3 font-mono text-[11px] text-slate-300 hover:border-cyan-300 hover:text-white"
                >
                  <Languages className="h-3.5 w-3.5" />
                  Retranslate
                </button>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-400/25 bg-[#050B14] px-3 font-mono text-[11px] text-rose-300 hover:border-rose-400 hover:text-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
