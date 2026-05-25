import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import { recomputeLevelCompletion } from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

const PASS_SCORE = 60;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ levelId: string }> },
) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { levelId } = await params;
  const userId = session.user.id;

  const level = await prisma.level.findUnique({
    where: { id: levelId },
    include: {
      language: true,
      lessons: { orderBy: { order: "asc" } },
      quizzes: { include: { questions: true } },
      codingAssignments: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!level) {
    return NextResponse.json({ error: "Level not found" }, { status: 404 });
  }

  const lessonIds = level.lessons.map((l) => l.id);
  const progresses = await prisma.userProgress.findMany({
    where: { userId, lessonId: { in: lessonIds } },
  });
  const done = new Set(
    progresses.filter((p) => p.completed).map((p) => p.lessonId),
  );

  const lessons = level.lessons.map((l, idx) => {
    const prev = level.lessons[idx - 1];
    const prevDone = prev ? done.has(prev.id) : true;
    const unlocked = idx === 0 || prevDone;
    return {
      id: l.id,
      order: l.order,
      title: l.title,
      content: l.content,
      completed: done.has(l.id),
      unlocked,
    };
  });

  const allLessonsDone =
    level.lessons.length > 0 && level.lessons.every((l) => done.has(l.id));
  const quizUnlocked = allLessonsDone;

  const quiz = level.quizzes[0] ?? null;
  let bestScore: number | null = null;
  if (quiz) {
    const agg = await prisma.userQuizAttempt.aggregate({
      where: { userId, quizId: quiz.id },
      _max: { score: true },
    });
    bestScore = agg._max.score;
  }

  const quizPassed = (bestScore ?? 0) >= PASS_SCORE;
  const assignmentUnlocked = quizUnlocked && quizPassed;

  const assignmentRows = await Promise.all(
    level.codingAssignments.map(async (assignment) => {
      const lastSubmission = await prisma.assignmentSubmission.findFirst({
        where: { userId, codingAssignmentId: assignment.id },
        orderBy: { createdAt: "desc" },
      });
      return {
        id: assignment.id,
        sortOrder: assignment.sortOrder,
        title: assignment.title,
        lastPassed: lastSubmission?.passed ?? false,
        description: assignment.description,
        ...(assignmentUnlocked ? { starterCode: assignment.starterCode } : {}),
      };
    }),
  );

  // Recompute on read so the stored snapshot tracks any data shifts (e.g. an
  // admin added a new lesson after the student finished the level). This is
  // cheap — a handful of indexed queries — and keeps the UI honest.
  const score = await recomputeLevelCompletion(prisma, userId, level.id);
  const completion = await prisma.levelCompletion.findUnique({
    where: { userId_levelId: { userId, levelId: level.id } },
    select: { clearedAt: true },
  });

  return NextResponse.json({
    level: {
      id: level.id,
      levelNumber: level.levelNumber,
      category: level.category,
      language: level.language,
    },
    lessons,
    quiz: quiz
      ? {
          id: quiz.id,
          unlocked: quizUnlocked,
          questionCount: quiz.questions.length,
          bestScore,
        }
      : null,
    assignments: assignmentRows.map((a) => ({
      ...a,
      unlocked: assignmentUnlocked,
    })),
    completion: score
      ? {
          percent: score.percent,
          cleared: score.cleared,
          lessonsPercent: score.lessonsPercent,
          quizBestScore: score.quizBestScore,
          assignmentsPercent: score.assignmentsPercent,
          clearedAt: completion?.clearedAt ?? null,
        }
      : null,
  });
}
