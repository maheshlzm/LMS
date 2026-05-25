import Link from "next/link";
import { getServerSession } from "next-auth";
import {
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Sparkles,
  Trophy,
} from "lucide-react";
import { redirect } from "next/navigation";

import { StudentProgressCharts } from "@/components/charts/StudentProgressCharts";
import { CfPanel } from "@/components/portal/CfPanel";
import { MetricCard } from "@/components/portal/MetricCard";
import { PortalShell } from "@/components/portal/PortalShell";
import { authOptions } from "@/lib/auth";
import { shortChartLabel } from "@/lib/chart-labels";
import {
  averagePercent,
  LEVEL_CATEGORIES,
  LEVEL_CATEGORY_LABEL,
  type LevelCategoryKey,
} from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StudentProgressPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?next=/dashboard/progress");

  const userId = session.user.id;

  const [
    languages,
    completedLessons,
    quizAttempts,
    submissions,
    passedSubs,
    recentAttempts,
    attemptRows,
    levelCompletions,
  ] = await Promise.all([
    prisma.language.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.userProgress.count({ where: { userId, completed: true } }),
    prisma.userQuizAttempt.count({ where: { userId } }),
    prisma.assignmentSubmission.count({ where: { userId } }),
    prisma.assignmentSubmission.count({ where: { userId, passed: true } }),
    prisma.userQuizAttempt.findMany({
      where: { userId },
      orderBy: { id: "desc" },
      take: 10,
      include: {
        quiz: {
          include: {
            level: { include: { language: true } },
          },
        },
      },
    }),
    prisma.userQuizAttempt.findMany({
      where: { userId },
      select: {
        quiz: {
          select: {
            level: { select: { language: { select: { id: true, name: true } } } },
          },
        },
      },
    }),
    prisma.levelCompletion.findMany({
      where: { userId },
      include: {
        level: {
          select: {
            category: true,
            language: { select: { id: true, name: true } },
          },
        },
      },
    }),
  ]);

  const categoryPercents: Record<LevelCategoryKey, number> = {
    BASIC: averagePercent(
      levelCompletions
        .filter((c) => c.level.category === "BASIC")
        .map((c) => c.percent),
    ),
    MEDIUM: averagePercent(
      levelCompletions
        .filter((c) => c.level.category === "MEDIUM")
        .map((c) => c.percent),
    ),
    ADVANCED: averagePercent(
      levelCompletions
        .filter((c) => c.level.category === "ADVANCED")
        .map((c) => c.percent),
    ),
  };
  const categoryCleared: Record<LevelCategoryKey, { cleared: number; total: number }> = {
    BASIC: {
      cleared: levelCompletions.filter((c) => c.level.category === "BASIC" && c.cleared).length,
      total: levelCompletions.filter((c) => c.level.category === "BASIC").length,
    },
    MEDIUM: {
      cleared: levelCompletions.filter((c) => c.level.category === "MEDIUM" && c.cleared).length,
      total: levelCompletions.filter((c) => c.level.category === "MEDIUM").length,
    },
    ADVANCED: {
      cleared: levelCompletions.filter((c) => c.level.category === "ADVANCED" && c.cleared).length,
      total: levelCompletions.filter((c) => c.level.category === "ADVANCED").length,
    },
  };
  const totalCleared = levelCompletions.filter((c) => c.cleared).length;
  const overallPercent = averagePercent(levelCompletions.map((c) => c.percent));

  const byLanguagePercents = languages.map((lang) => {
    const rows = levelCompletions.filter((c) => c.level.language.id === lang.id);
    return {
      id: lang.id,
      name: lang.name,
      percent: averagePercent(rows.map((r) => r.percent)),
      cleared: rows.filter((r) => r.cleared).length,
      total: rows.length,
    };
  });

  const attemptsByLang = new Map<string, number>();
  for (const row of attemptRows) {
    const id = row.quiz.level.language.id;
    attemptsByLang.set(id, (attemptsByLang.get(id) ?? 0) + 1);
  }

  const quizAttemptsByTrack = languages.map((l) => ({
    name: shortChartLabel(l.name, 14),
    value: attemptsByLang.get(l.id) ?? 0,
  }));

  const failedSubs = Math.max(0, submissions - passedSubs);
  const assignmentOutcomes = [
    { name: "Passed", value: passedSubs },
    { name: "Not passed", value: failedSubs },
  ];

  return (
    <PortalShell
      kind="candidate"
      title="Activity"
      subtitle="Your completions, attempts, and recent quiz scores."
      breadcrumbs={[
        { label: "Learner", href: "/dashboard" },
        { label: "Activity" },
      ]}
      workspaceLabel="Progress"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Lessons done"
          value={String(completedLessons)}
          delta="Completed lesson steps"
          sparklineTrend="up"
          icon={GraduationCap}
        />
        <MetricCard
          title="Quiz attempts"
          value={String(quizAttempts)}
          delta="Includes retries"
          sparklineTrend="flat"
          icon={Sparkles}
        />
        <MetricCard
          title="Assignments submitted"
          value={String(submissions)}
          delta={`${passedSubs} passed`}
          deltaPositive={passedSubs > 0}
          sparklineTrend={passedSubs > 0 ? "up" : "down"}
          icon={ClipboardCheck}
        />
        <MetricCard
          title="Pass rate (submits)"
          value={
            submissions === 0 ? "—" : `${Math.round((passedSubs / submissions) * 100)}%`
          }
          hint={submissions === 0 ? "No submissions yet" : "Based on your submissions"}
          sparklineTrend={passedSubs >= submissions / 2 ? "up" : "flat"}
          icon={CheckCircle2}
        />
      </div>

      <CfPanel
        title={`Level scores · ${overallPercent}% overall · ${totalCleared}/${levelCompletions.length} cleared`}
        className="mt-6"
      >
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Saved per level: blended from lessons (30%), best quiz (40%), and assignments (30%).
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVEL_CATEGORIES.map((key) => (
            <MetricCard
              key={key}
              title={`${LEVEL_CATEGORY_LABEL[key]} tier`}
              value={`${categoryPercents[key]}%`}
              delta={`${categoryCleared[key].cleared}/${categoryCleared[key].total} cleared`}
              deltaPositive={categoryCleared[key].cleared > 0}
              sparklineTrend={categoryPercents[key] >= 60 ? "up" : "flat"}
              icon={Layers}
            />
          ))}
          <MetricCard
            title="Overall"
            value={`${overallPercent}%`}
            delta={`${totalCleared} levels cleared`}
            deltaPositive={totalCleared > 0}
            sparklineTrend={overallPercent >= 60 ? "up" : "flat"}
            icon={Trophy}
          />
        </div>

        {byLanguagePercents.some((l) => l.total > 0) ? (
          <div className="mt-5">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Track rollup
            </div>
            <ul className="space-y-3">
              {byLanguagePercents
                .filter((l) => l.total > 0)
                .map((l) => (
                  <li key={l.id}>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <span className="min-w-0 truncate">{l.name}</span>
                      <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
                        {l.percent}% · {l.cleared}/{l.total} cleared
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[var(--brand-1)] transition-all"
                        style={{ width: `${Math.min(100, l.percent)}%` }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ) : null}
      </CfPanel>

      <StudentProgressCharts
        quizAttemptsByTrack={quizAttemptsByTrack}
        assignmentOutcomes={assignmentOutcomes}
      />

      <CfPanel title="Recent quiz attempts" className="mt-6">
        {recentAttempts.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No quiz attempts yet.{" "}
            <Link href="/dashboard" className="font-semibold text-[var(--brand-1)] hover:underline">
              Open a track
            </Link>{" "}
            and complete lessons to unlock quizzes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th className="pb-2 pr-4 font-semibold">Track</th>
                  <th className="pb-2 pr-4 font-semibold">Level</th>
                  <th className="pb-2 font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {recentAttempts.map((a) => (
                  <tr key={a.id} className="text-slate-800 dark:text-slate-200">
                    <td className="py-2.5 pr-4 font-medium">
                      {a.quiz.level.language.name}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                      Level {a.quiz.level.levelNumber}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={
                          a.score >= 60
                            ? "font-semibold text-emerald-600 dark:text-emerald-400"
                            : "font-semibold text-slate-900 dark:text-white"
                        }
                      >
                        {a.score}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CfPanel>
    </PortalShell>
  );
}
