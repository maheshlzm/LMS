import { getServerSession } from "next-auth";
import { BookOpen, CheckCircle2, Layers, Target } from "lucide-react";
import { redirect } from "next/navigation";

import { StudentDashboardGlimpses } from "@/components/dashboard/StudentDashboardGlimpses";
import { StudentOverviewCharts } from "@/components/charts/StudentOverviewCharts";
import { LanguageCatalog } from "@/components/dashboard/LanguageCatalog";
import { MetricCard } from "@/components/portal/MetricCard";
import { PortalShell } from "@/components/portal/PortalShell";
import { authOptions } from "@/lib/auth";
import { shortChartLabel } from "@/lib/chart-labels";
import { resolveLanguageBlurb, resolveLanguageCover } from "@/lib/language-visuals";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StudentDashboardHome() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?next=/dashboard");

  const userId = session.user.id;

  const [
    languages,
    languagesWithLessons,
    completedLessons,
    quizAttempts,
    levelsTouched,
    completedProgressRows,
    quizScores,
  ] = await Promise.all([
    prisma.language.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { levels: true } } },
    }),
    prisma.language.findMany({
      orderBy: { name: "asc" },
      include: {
        levels: { include: { _count: { select: { lessons: true } } } },
      },
    }),
    prisma.userProgress.count({ where: { userId, completed: true } }),
    prisma.userQuizAttempt.count({ where: { userId } }),
    prisma.userProgress
      .findMany({
        where: { userId },
        select: { lesson: { select: { levelId: true } } },
      })
      .then((rows) => new Set(rows.map((r) => r.lesson.levelId)).size),
    prisma.userProgress.findMany({
      where: { userId, completed: true },
      select: {
        lesson: {
          select: {
            level: { select: { language: { select: { id: true, name: true } } } },
          },
        },
      },
    }),
    prisma.userQuizAttempt.findMany({
      where: { userId },
      select: { score: true },
    }),
  ]);

  const levelWord = levelsTouched === 1 ? "level" : "levels";

  const lessonsByLangId = new Map<string, number>();
  for (const row of completedProgressRows) {
    const id = row.lesson.level.language.id;
    lessonsByLangId.set(id, (lessonsByLangId.get(id) ?? 0) + 1);
  }

  const courseRows = languagesWithLessons.map((l) => ({
    id: l.id,
    name: l.name,
    done: lessonsByLangId.get(l.id) ?? 0,
    total: l.levels.reduce((s, lv) => s + lv._count.lessons, 0),
  }));

  const lessonsByTrack = languages.map((l) => ({
    name: shortChartLabel(l.name, 14),
    value: lessonsByLangId.get(l.id) ?? 0,
  }));

  let bandLow = 0;
  let bandMid = 0;
  let bandHigh = 0;
  for (const a of quizScores) {
    if (a.score < 60) bandLow++;
    else if (a.score < 80) bandMid++;
    else bandHigh++;
  }
  const quizScoreBands = [
    { name: "Below 60%", value: bandLow },
    { name: "60–79%", value: bandMid },
    { name: "80%+", value: bandHigh },
  ];

  const tracks = languages.map((l) => ({
    id: l.id,
    name: l.name,
    coverImageUrl: resolveLanguageCover(l.name, l.coverImageUrl),
    description: resolveLanguageBlurb(l.name, l.shortDescription),
    levelCount: l._count.levels,
  }));

  const profileName = session.user.name || session.user.email || "Student";
  const profileEmail = session.user.email ?? "";

  return (
    <PortalShell
      kind="candidate"
      title="Account overview"
      subtitle="Track progress across languages, levels, quizzes, and assignments."
      breadcrumbs={[{ label: "Learner", href: "/dashboard" }, { label: "Overview" }]}
      workspaceLabel="All tracks"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Lessons completed"
          value={String(completedLessons)}
          hint="UserProgress — completed"
          sparklineTrend="up"
          icon={CheckCircle2}
        />
        <MetricCard
          title="Quiz attempts"
          value={String(quizAttempts)}
          hint="All tries, all quizzes"
          sparklineTrend="flat"
          icon={Target}
        />
        <MetricCard
          title="Levels in progress"
          value={String(levelsTouched)}
          hint={`Distinct ${levelWord} touched`}
          sparklineTrend={levelsTouched > 0 ? "up" : "flat"}
          icon={Layers}
        />
        <MetricCard
          title="Tracks available"
          value={String(languages.length)}
          hint="Languages in catalog"
          sparklineTrend="flat"
          icon={BookOpen}
        />
      </div>

      <StudentDashboardGlimpses
        courseRows={courseRows}
        completedLessons={completedLessons}
        quizAttempts={quizAttempts}
        levelsTouched={levelsTouched}
        profileName={profileName}
        profileEmail={profileEmail}
      />

      <StudentOverviewCharts lessonsByTrack={lessonsByTrack} quizScoreBands={quizScoreBands} />

      <LanguageCatalog tracks={tracks} />
    </PortalShell>
  );
}
