import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  LineChart,
  Users,
} from "lucide-react";
import Link from "next/link";

import { AdminOverviewCharts } from "@/components/charts/AdminOverviewCharts";
import { CfPanel } from "@/components/portal/CfPanel";
import { MetricCard } from "@/components/portal/MetricCard";
import { PortalShell } from "@/components/portal/PortalShell";
import { shortChartLabel } from "@/lib/chart-labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [
    studentCount,
    languageCount,
    completedLessonRows,
    quizAttemptCount,
    submissionCount,
    levelCount,
    passedSubs,
    failedSubs,
    langsWithLessons,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.language.count(),
    prisma.userProgress.count({ where: { completed: true } }),
    prisma.userQuizAttempt.count(),
    prisma.assignmentSubmission.count(),
    prisma.level.count(),
    prisma.assignmentSubmission.count({ where: { passed: true } }),
    prisma.assignmentSubmission.count({ where: { passed: false } }),
    prisma.language.findMany({
      orderBy: { name: "asc" },
      include: {
        levels: {
          include: { _count: { select: { lessons: true } } },
        },
      },
    }),
  ]);

  const catalogLessonsByTrack = langsWithLessons.map((lang) => ({
    name: shortChartLabel(lang.name, 14),
    value: lang.levels.reduce((s, lv) => s + lv._count.lessons, 0),
  }));

  const submissionOutcomes = [
    { name: "Passed", value: passedSubs },
    { name: "Not passed", value: failedSubs },
  ];

  const nextSteps = [
    { t: "Open content studio", d: "Create languages, levels, and lessons", href: "/admin/dashboard" },
    { t: "Review students", d: "See enrollments and completion signals", href: "/admin/candidates" },
    { t: "Inspect catalog", d: "Browse live Neon-backed tracks", href: "/admin/courses" },
    { t: "Full analytics grid", d: "Aggregates across users and content", href: "/admin/analytics" },
  ];

  return (
    <PortalShell
      kind="admin"
      title="Account home"
      subtitle="High-signal metrics for your LMS deployment. Data is read directly from PostgreSQL."
      breadcrumbs={[{ label: "Admin" }]}
      workspaceLabel="Production"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title="Students"
          value={String(studentCount)}
          hint="Registered STUDENT role accounts"
          sparklineTrend="up"
          icon={Users}
        />
        <MetricCard
          title="Tracks"
          value={String(languageCount)}
          hint={`${levelCount} levels across catalog`}
          sparklineTrend="flat"
          icon={BookOpen}
        />
        <MetricCard
          title="Lesson completions"
          value={String(completedLessonRows)}
          hint="UserProgress completed rows"
          sparklineTrend="up"
          icon={CheckCircle2}
        />
        <MetricCard
          title="Quiz attempts"
          value={String(quizAttemptCount)}
          hint="Across all learners"
          sparklineTrend="flat"
          icon={LineChart}
        />
        <MetricCard
          title="Assignment submissions"
          value={String(submissionCount)}
          hint="Total submits recorded"
          sparklineTrend={submissionCount > 0 ? "up" : "flat"}
          icon={ClipboardList}
        />
      </div>

      <AdminOverviewCharts
        catalogLessonsByTrack={catalogLessonsByTrack}
        submissionOutcomes={submissionOutcomes}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <CfPanel title="Next steps">
          <ul className="divide-y divide-slate-100 dark:divide-white/10">
            {nextSteps.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="group flex items-center justify-between gap-3 py-3.5 transition first:pt-0 last:pb-0 hover:opacity-90"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{s.t}</div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{s.d}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--brand-1)]" />
                </Link>
              </li>
            ))}
          </ul>
        </CfPanel>

        <CfPanel title="Pipelines (placeholder)">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Model draft → review → publish states in the database when you need editorial workflows.
            For now, content edits apply immediately through the studio APIs.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { k: "Drafts", v: "—" },
              { k: "In review", v: "—" },
              { k: "Live", v: String(languageCount) },
            ].map((a) => (
              <div
                key={a.k}
                className="rounded-md border border-slate-200/80 bg-slate-50/80 px-3 py-3 dark:border-white/10 dark:bg-white/[0.02]"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {a.k}
                </div>
                <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{a.v}</div>
              </div>
            ))}
          </div>
        </CfPanel>
      </div>
    </PortalShell>
  );
}
