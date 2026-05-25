"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { MARKETING_TRACKS } from "@/lib/marketing-tracks";

export function TrainingMenu({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        Training
        <ChevronDown className={cn("h-4 w-4 opacity-70 transition", open && "rotate-180")} />
      </button>
      {open ? (
        <>
          <button
            type="button"
            aria-label="Close training menu"
            className="fixed inset-0 z-40 cursor-default bg-transparent"
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute left-1/2 z-50 mt-2 w-[min(100vw-2rem,920px)] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_90px_rgba(2,6,23,0.18)] dark:border-white/10 dark:bg-slate-950 lg:left-0 lg:w-[640px] lg:translate-x-0"
            role="dialog"
            aria-label="Training tracks"
          >
            <div className="mb-3 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Core tracks
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {MARKETING_TRACKS.map((t) => (
                <Link
                  key={t.slug}
                  href={`/training#${t.slug}`}
                  onClick={() => setOpen(false)}
                  className="group flex gap-3 rounded-xl border border-slate-200/90 bg-slate-50/50 p-2.5 transition hover:border-[var(--brand-1)]/40 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                >
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={t.coverUrl}
                      alt=""
                      fill
                      className="object-cover transition duration-300 group-hover:scale-105"
                      sizes="96px"
                    />
                  </div>
                  <div className="min-w-0 flex-1 py-0.5">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">{t.name}</div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t.levelLabel}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-slate-600 dark:text-slate-400">
                      {t.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
              <Link
                href="/training"
                className="text-sm font-bold text-[var(--brand-1)] hover:underline"
                onClick={() => setOpen(false)}
              >
                View all training
              </Link>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
