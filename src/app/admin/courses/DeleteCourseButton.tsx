"use client";

import { AlertTriangle, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

export function DeleteCourseButton({
  languageId,
  languageName,
}: {
  languageId: string;
  languageName: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const busy = submitting || pending;
  const matches = confirmText.trim() === languageName;

  const closeModal = useCallback(() => {
    if (busy) return;
    setOpen(false);
    setConfirmText("");
    setErrorMessage(null);
  }, [busy]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeModal]);

  async function handleConfirmDelete() {
    if (!matches || busy) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/languages/${languageId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as
          | { error?: string }
          | null;
        setErrorMessage(data?.error ?? "Failed to delete language.");
        return;
      }
      setOpen(false);
      setConfirmText("");
      startTransition(() => router.refresh());
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete ${languageName}`}
        className="inline-flex items-center gap-1.5 rounded-md bg-rose-600/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow transition hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/60"
      >
        <Trash2 className="h-3 w-3" />
        Delete
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-course-title-${languageId}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={closeModal}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            tabIndex={-1}
          />

          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-start gap-3 border-b border-slate-100 bg-rose-50/60 px-5 py-4 dark:border-white/10 dark:bg-rose-500/10">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id={`delete-course-title-${languageId}`}
                  className="text-base font-bold text-slate-900 dark:text-white"
                >
                  Delete course
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  This action is permanent and cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={busy}
                aria-label="Close dialog"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <p>
                  You are about to permanently delete the course{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    &quot;{languageName}&quot;
                  </span>
                  .
                </p>
                <p>
                  All of its levels, lessons, quizzes, assignments, and student
                  progress will be removed from the database.
                </p>
              </div>

              <div className="rounded-lg border border-rose-200 bg-rose-50/60 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
                To confirm, type{" "}
                <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rose-900 dark:bg-rose-500/20 dark:text-rose-100">
                  {languageName}
                </code>{" "}
                in the box below.
              </div>

              <div>
                <label
                  htmlFor={`delete-course-input-${languageId}`}
                  className="sr-only"
                >
                  Type {languageName} to confirm
                </label>
                <input
                  ref={inputRef}
                  id={`delete-course-input-${languageId}`}
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && matches && !busy) {
                      e.preventDefault();
                      void handleConfirmDelete();
                    }
                  }}
                  placeholder={languageName}
                  disabled={busy}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-300/50 disabled:opacity-60 dark:border-white/15 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {errorMessage ? (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                  {errorMessage}
                </p>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-white/10 dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={closeModal}
                disabled={busy}
                className="h-9 rounded-md px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={!matches || busy}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-rose-600 px-4 text-xs font-bold uppercase tracking-wide text-white shadow transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/60 disabled:cursor-not-allowed disabled:bg-rose-300 disabled:text-white/80 dark:disabled:bg-rose-500/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {busy ? "Deleting…" : "Delete course"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
