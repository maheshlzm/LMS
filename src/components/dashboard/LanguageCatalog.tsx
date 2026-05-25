"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, LayoutGrid, List } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

export type TrackCardModel = {
  id: string;
  name: string;
  coverImageUrl: string;
  description: string;
  levelCount: number;
};

const VIEW_KEY = "lms_track_catalog_view_v1";

export function LanguageCatalog({ tracks }: { tracks: TrackCardModel[] }) {
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const v = window.localStorage.getItem(VIEW_KEY);
    if (v === "list" || v === "grid") setView(v);
  }, []);

  function setMode(mode: "grid" | "list") {
    setView(mode);
    window.localStorage.setItem(VIEW_KEY, mode);
  }

  if (tracks.length === 0) {
    return (
      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/60">
        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Learning tracks</h2>
        </div>
        <div className="p-4 text-sm text-slate-600 dark:text-slate-400">
          No tracks yet. Ask an admin to run the seed or create languages in the content studio.
        </div>
      </div>
    );
  }

  return (
    <div
      id="learning-tracks"
      className="mt-6 overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/60"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Learning tracks</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Pick a language — grid or list view
          </p>
        </div>
        <div
          className="flex rounded-lg border border-slate-200/90 bg-white p-0.5 shadow-sm dark:border-white/10 dark:bg-slate-950"
          role="group"
          aria-label="Catalog view"
        >
          <button
            type="button"
            onClick={() => setMode("grid")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition",
              view === "grid"
                ? "bg-[var(--brand-1)] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10",
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setMode("list")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition",
              view === "list"
                ? "bg-[var(--brand-1)] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10",
            )}
          >
            <List className="h-3.5 w-3.5" aria-hidden />
            List
          </button>
        </div>
      </div>

      <div className="p-4">
        {view === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {tracks.map((t) => (
              <Link
                key={t.id}
                href={`/dashboard/${t.id}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-1)] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                <article className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-slate-900/40">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={t.coverImageUrl}
                      alt={`${t.name} programming track cover`}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/10" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-lg font-bold tracking-tight text-white drop-shadow-sm">
                        {t.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-white/85">
                        {t.levelCount} {t.levelCount === 1 ? "level" : "levels"}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 p-4 dark:border-white/10">
                    <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {t.description}
                    </p>
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold text-[var(--brand-1)]">
                      Open track
                      <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {tracks.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/dashboard/${t.id}`}
                  className="group flex gap-4 rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 transition hover:border-[var(--brand-1)]/35 hover:bg-white dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/[0.05]"
                >
                  <div className="relative h-[4.5rem] w-[6.5rem] shrink-0 overflow-hidden rounded-lg sm:h-24 sm:w-36">
                    <Image
                      src={t.coverImageUrl}
                      alt={`${t.name} track thumbnail`}
                      fill
                      className="object-cover transition duration-300 group-hover:scale-105"
                      sizes="144px"
                    />
                  </div>
                  <div className="min-w-0 flex-1 py-0.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                          {t.levelCount} {t.levelCount === 1 ? "level" : "levels"}
                        </p>
                      </div>
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--brand-1)]" />
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {t.description}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
