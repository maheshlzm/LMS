import { BookOpen, CheckCircle2, ClipboardList, LineChart, Users } from "lucide-react";

import { AdminAnalyticsCharts } from "@/components/charts/AdminAnalyticsCharts";
import { CfPanel } from "@/components/portal/CfPanel";
import { MetricCard } from "@/components/portal/MetricCard";
import { PortalShell } from "@/components/portal/PortalShell";
import { shortChartLabel } from "@/lib/chart-labels";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminAnalytics() {
  const [
    studentCount,
    adminCount,
    languageCount,
    levelCount,
    lessonCount,
    quizAttemptCount,
    submissionCount,
    completedLessonRows,
    languages,
    completionRows,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.language.count(),
    prisma.level.count(),
    prisma.lesson.count(),
    prisma.userQuizAttempt.count(),
    prisma.assignmentSubmission.count(),
    prisma.userProgress.count({ where: { completed: true } }),
    prisma.language.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.userProgress.findMany({
      where: { completed: true },
      select: {
        lesson: {
          select: {
            level: { select: { language: { select: { id: true, name: true } } } },
          },
        },
      },
    }),
  ]);

  const completionsByLangId = new Map<string, number>();
  for (const row of completionRows) {
    const id = row.lesson.level.language.id;
    completionsByLangId.set(id, (completionsByLangId.get(id) ?? 0) + 1);
  }

  const completionsByTrack = languages.map((l) => ({
    name: shortChartLabel(l.name, 14),
    value: completionsByLangId.get(l.id) ?? 0,
  }));

  const usersByRole = [
    { name: "Students", value: studentCount },
    { name: "Admins", value: adminCount },
  ];

  return (
    <PortalShell
      kind="admin"
      title="Analytics"
      subtitle="Aggregates from your PostgreSQL LMS schema."
      breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Analytics" }]}
      workspaceLabel="Metrics"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Students" value={String(studentCount)} icon={Users} sparklineTrend="up" />
        <MetricCard title="Admins" value={String(adminCount)} hint="Staff accounts" sparklineTrend="flat" />
        <MetricCard
          title="Languages"
          value={String(languageCount)}
          icon={BookOpen}
          sparklineTrend="flat"
        />
        <MetricCard title="Levels" value={String(levelCount)} hint="Across catalog" sparklineTrend="flat" />
        <MetricCard title="Lessons" value={String(lessonCount)} hint="Total nodes" sparklineTrend="flat" />
        <MetricCard
          title="Completions"
          value={String(completedLessonRows)}
          icon={CheckCircle2}
          sparklineTrend="up"
        />
        <MetricCard
          title="Quiz attempts"
          value={String(quizAttemptCount)}
          icon={LineChart}
          sparklineTrend="flat"
        />
        <MetricCard
          title="Submissions"
          value={String(submissionCount)}
          icon={ClipboardList}
          sparklineTrend="flat"
        />
      </div>

      <AdminAnalyticsCharts completionsByTrack={completionsByTrack} usersByRole={usersByRole} />

      <CfPanel title="Definitions" className="mt-6">
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <li>
            Lesson completions count{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-200">UserProgress</span> rows
            with <span className="font-semibold text-slate-900 dark:text-slate-200">completed = true</span>.
          </li>
          <li>For time-series charts, add events or pipe data to your analytics stack.</li>
        </ul>
      </CfPanel>
    </PortalShell>
  );
}
