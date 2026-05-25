import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

import { CfPanel } from "@/components/portal/CfPanel";
import { PortalShell } from "@/components/portal/PortalShell";
import { authOptions } from "@/lib/auth";
import { resolveLanguageBlurb, resolveLanguageCover } from "@/lib/language-visuals";
import {
  averagePercent,
  LEVEL_CATEGORIES,
  LEVEL_CATEGORY_LABEL,
  type LevelCategoryKey,
} from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CATEGORY_DESCRIPTION: Record<LevelCategoryKey, string> = {
  BASIC: "Foundations — syntax, types, and simple I/O.",
  MEDIUM: "Control flow, arrays, and structured problem solving.",
  ADVANCED: "Pointers, memory, modules, and larger programs.",
};

export default async function LanguageLevelsPage({
  params,
}: {
  params: Promise<{ languageId: string }>;
}) {
  const { languageId } = await params;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;

  const language = await prisma.language.findUnique({
    where: { id: languageId },
    include: {
      levels: {
        orderBy: [
          { category: "asc" },
          { categoryLevelNumber: "asc" },
          { levelNumber: "asc" },
        ],
      },
    },
  });

  if (!language) return notFound();

  const cover = resolveLanguageCover(language.name, language.coverImageUrl);
  const blurb = resolveLanguageBlurb(language.name, language.shortDescription);

  const completions = userId
    ? await prisma.levelCompletion.findMany({
        where: {
          userId,
          levelId: { in: language.levels.map((l) => l.id) },
        },
      })
    : [];
  const completionByLevelId = new Map(completions.map((c) => [c.levelId, c]));

  const levelsByCategory: Record<LevelCategoryKey, typeof language.levels> = {
    BASIC: [],
    MEDIUM: [],
    ADVANCED: [],
  };
  for (const lv of language.levels) {
    const key = (lv.category as LevelCategoryKey) ?? "BASIC";
    levelsByCategory[key].push(lv);
  }

  const categoryPercents = LEVEL_CATEGORIES.map((key) => {
    const inCat = levelsByCategory[key];
    return {
      key,
      label: LEVEL_CATEGORY_LABEL[key],
      description: CATEGORY_DESCRIPTION[key],
      totalLevels: inCat.length,
      clearedLevels: inCat.filter(
        (lv) => completionByLevelId.get(lv.id)?.cleared,
      ).length,
      percent: averagePercent(
        inCat.map((lv) => completionByLevelId.get(lv.id)?.percent ?? 0),
      ),
    };
  });

  const overallPercent = averagePercent(
    language.levels.map((lv) => completionByLevelId.get(lv.id)?.percent ?? 0),
  );
  const allCleared =
    language.levels.length > 0 &&
    language.levels.every((lv) => completionByLevelId.get(lv.id)?.cleared);

  return (
    <PortalShell
      kind="candidate"
      title={language.name}
      subtitle="Levels unlock in order — each level has lessons, a quiz (60%+), and an assignment."
      breadcrumbs={[
        { label: "Learner", href: "/dashboard" },
        { label: language.name },
      ]}
      workspaceLabel={`Track: ${language.name}`}
    >
      <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/50">
        <div className="relative aspect-[21/9] max-h-[220px] min-h-[140px] w-full sm:aspect-[24/9]">
          <Image
            src={cover}
            alt={`${language.name} track banner`}
            fill
            className="object-cover"
            sizes="(max-width:1280px) 100vw, 1280px"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-0 left-0 max-w-xl p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Learning track</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{language.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">{blurb}</p>
          </div>
        </div>
      </div>

      {userId && language.levels.length > 0 ? (
        <CfPanel
          title={
            allCleared
              ? `Track cleared · ${overallPercent}% overall`
              : `Your ${language.name} progress · ${overallPercent}% overall`
          }
          className="mt-6"
        >
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            Averaged from the lessons, best quiz, and assignment results saved for each level.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {categoryPercents.map((c) => (
              <div
                key={c.key}
                className="rounded-lg border border-slate-200/90 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    {c.label}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400">
                    {c.clearedLevels}/{c.totalLevels} cleared
                  </div>
                </div>
                <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {c.percent}%
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {c.description}
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[var(--brand-1)] transition-all"
                    style={{ width: `${Math.min(100, c.percent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CfPanel>
      ) : null}

      <CfPanel title={`Levels · ${language.name}`} className="mt-6">
        {language.levels.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No levels for this track yet.</p>
        ) : (
          <div className="space-y-8">
            {LEVEL_CATEGORIES.map((key) => {
              const inCat = levelsByCategory[key];
              if (inCat.length === 0) return null;
              return (
                <div key={key}>
                  <div className="mb-3 flex flex-wrap items-end justify-between gap-2 border-b border-slate-200/80 pb-2 dark:border-white/10">
                    <div>
                      <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                        {LEVEL_CATEGORY_LABEL[key]}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {CATEGORY_DESCRIPTION[key]}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {inCat.length} {inCat.length === 1 ? "level" : "levels"}
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {inCat.map((lv) => {
                      const c = completionByLevelId.get(lv.id);
                      return (
                        <Link
                          key={lv.id}
                          href={`/dashboard/level/${lv.id}`}
                          className="flex flex-col rounded-lg border border-slate-200/90 bg-slate-50/50 p-4 transition hover:border-[var(--brand-1)]/35 hover:bg-white hover:shadow-sm dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/[0.06]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-white/10 dark:text-slate-300">
                              {LEVEL_CATEGORY_LABEL[key]}
                            </span>
                            {c?.cleared ? (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                                Cleared
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">Level</span>
                            )}
                          </div>
                          <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                            {lv.levelNumber}
                          </div>
                          {userId ? (
                            <>
                              <div className="mt-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Score: {c?.percent ?? 0}%
                              </div>
                              <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <div
                                  className={
                                    c?.cleared
                                      ? "h-full rounded-full bg-emerald-500 transition-all"
                                      : "h-full rounded-full bg-[var(--brand-1)] transition-all"
                                  }
                                  style={{ width: `${Math.min(100, c?.percent ?? 0)}%` }}
                                />
                              </div>
                            </>
                          ) : null}
                          <div className="mt-3 text-xs font-semibold text-[var(--brand-1)]">Open level →</div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CfPanel>
    </PortalShell>
  );
}
