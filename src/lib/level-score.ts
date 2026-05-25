import type { Prisma, PrismaClient } from "@prisma/client";

// Weights used when blending the three signals into a single level percentage.
// They re-normalise dynamically when a level is missing one of the parts (e.g.
// no quiz seeded yet), so a partially configured level still scores cleanly.
const LESSON_WEIGHT = 0.3;
const QUIZ_WEIGHT = 0.4;
const ASSIGNMENT_WEIGHT = 0.3;

// Quiz pass threshold lives in the API routes too. Keep this in sync if you
// ever change it — the helper only uses it for the "cleared" flag.
export const QUIZ_PASS_SCORE = 60;

export type LevelScoreInput = {
  totalLessons: number;
  lessonsDone: number;
  hasQuiz: boolean;
  quizBestScore: number;
  totalAssignments: number;
  assignmentsPassed: number;
};

export type LevelScoreParts = {
  percent: number;
  cleared: boolean;
  lessonsPercent: number;
  quizBestScore: number;
  assignmentsPercent: number;
};

export function computeLevelScore(input: LevelScoreInput): LevelScoreParts {
  const {
    totalLessons,
    lessonsDone,
    hasQuiz,
    quizBestScore,
    totalAssignments,
    assignmentsPassed,
  } = input;

  const lessonsPercent =
    totalLessons > 0 ? (lessonsDone / totalLessons) * 100 : 0;
  const assignmentsPercent =
    totalAssignments > 0 ? (assignmentsPassed / totalAssignments) * 100 : 0;
  const safeQuiz = Math.max(0, Math.min(100, quizBestScore));

  const lW = totalLessons > 0 ? LESSON_WEIGHT : 0;
  const qW = hasQuiz ? QUIZ_WEIGHT : 0;
  const aW = totalAssignments > 0 ? ASSIGNMENT_WEIGHT : 0;
  const weightSum = lW + qW + aW;

  const weighted =
    weightSum === 0
      ? 0
      : (lW * lessonsPercent + qW * safeQuiz + aW * assignmentsPercent) /
        weightSum;

  const lessonsCleared = totalLessons === 0 || lessonsDone >= totalLessons;
  const quizCleared = !hasQuiz || safeQuiz >= QUIZ_PASS_SCORE;
  const assignmentsCleared =
    totalAssignments === 0 || assignmentsPassed >= totalAssignments;

  return {
    percent: Math.round(weighted),
    cleared: lessonsCleared && quizCleared && assignmentsCleared,
    lessonsPercent: Math.round(lessonsPercent),
    quizBestScore: Math.round(safeQuiz),
    assignmentsPercent: Math.round(assignmentsPercent),
  };
}

type PrismaLike = PrismaClient | Prisma.TransactionClient;

// Reads the lesson / quiz / assignment state for one (userId, levelId) and
// upserts the LevelCompletion snapshot. Call this from any mutation route that
// can change those signals so the stored percentage stays current.
export async function recomputeLevelCompletion(
  db: PrismaLike,
  userId: string,
  levelId: string,
): Promise<LevelScoreParts | null> {
  const level = await db.level.findUnique({
    where: { id: levelId },
    include: {
      lessons: { select: { id: true } },
      quizzes: { select: { id: true } },
      codingAssignments: { select: { id: true } },
    },
  });
  if (!level) return null;

  const lessonIds = level.lessons.map((l) => l.id);
  const lessonsDone =
    lessonIds.length === 0
      ? 0
      : await db.userProgress.count({
          where: { userId, completed: true, lessonId: { in: lessonIds } },
        });

  const quiz = level.quizzes[0] ?? null;
  let quizBestScore = 0;
  if (quiz) {
    const agg = await db.userQuizAttempt.aggregate({
      where: { userId, quizId: quiz.id },
      _max: { score: true },
    });
    quizBestScore = agg._max.score ?? 0;
  }

  const assignmentIds = level.codingAssignments.map((a) => a.id);
  let assignmentsPassed = 0;
  if (assignmentIds.length > 0) {
    const grouped = await db.assignmentSubmission.groupBy({
      by: ["codingAssignmentId"],
      where: {
        userId,
        passed: true,
        codingAssignmentId: { in: assignmentIds },
      },
    });
    assignmentsPassed = grouped.length;
  }

  const parts = computeLevelScore({
    totalLessons: level.lessons.length,
    lessonsDone,
    hasQuiz: !!quiz,
    quizBestScore,
    totalAssignments: level.codingAssignments.length,
    assignmentsPassed,
  });

  const existing = await db.levelCompletion.findUnique({
    where: { userId_levelId: { userId, levelId } },
    select: { clearedAt: true },
  });
  // Stamp clearedAt the first time the level flips to cleared, then leave it
  // alone so a later retake doesn't reset the celebration timestamp.
  const clearedAt =
    parts.cleared && !existing?.clearedAt ? new Date() : existing?.clearedAt ?? null;

  await db.levelCompletion.upsert({
    where: { userId_levelId: { userId, levelId } },
    create: {
      userId,
      levelId,
      percent: parts.percent,
      cleared: parts.cleared,
      lessonsPercent: parts.lessonsPercent,
      quizBestScore: parts.quizBestScore,
      assignmentsPercent: parts.assignmentsPercent,
      clearedAt,
    },
    update: {
      percent: parts.percent,
      cleared: parts.cleared,
      lessonsPercent: parts.lessonsPercent,
      quizBestScore: parts.quizBestScore,
      assignmentsPercent: parts.assignmentsPercent,
      clearedAt,
    },
  });

  return parts;
}

export type LevelCategoryKey = "BASIC" | "MEDIUM" | "ADVANCED";

export const LEVEL_CATEGORIES: LevelCategoryKey[] = [
  "BASIC",
  "MEDIUM",
  "ADVANCED",
];

export const LEVEL_CATEGORY_LABEL: Record<LevelCategoryKey, string> = {
  BASIC: "Basic",
  MEDIUM: "Medium",
  ADVANCED: "Advanced",
};

export function averagePercent(values: number[]): number {
  if (values.length === 0) return 0;
  const total = values.reduce((s, v) => s + v, 0);
  return Math.round(total / values.length);
}
