import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { MARKETING_TRACKS } from "@/lib/marketing-tracks";

export default function TrainingPage() {
  return (
    <main className="container-page py-10">
      <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Training
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Core language tracks
      </h1>
      <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
        Same catalog themes you see inside the learner dashboard: levels, quizzes, assignments, and progress
        reporting—presented here for prospective students and teams.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-2">
        {MARKETING_TRACKS.map((t) => (
          <article
            key={t.slug}
            id={t.slug}
            className="scroll-mt-28 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/40"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src={t.coverUrl}
                alt={`${t.name} track`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority={t.slug === "c"}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/10" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h2 className="text-lg font-bold tracking-tight text-white drop-shadow-sm">{t.name}</h2>
                <p className="mt-0.5 text-xs font-medium text-white/85">{t.levelLabel}</p>
              </div>
            </div>
            <div className="border-t border-slate-100 p-5 dark:border-white/10">
              <p className="text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
                {t.description}
              </p>
              <ul className="mt-4 space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--brand-1)]" />
                    {h}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-5 inline-flex items-center gap-1 text-sm font-extrabold text-[var(--brand-1)] hover:underline"
              >
                Get started with {t.name}
                <ChevronRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
