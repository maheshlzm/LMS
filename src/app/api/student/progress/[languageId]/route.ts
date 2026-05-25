import type { LevelCategory } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import {
  averagePercent,
  LEVEL_CATEGORIES,
  recomputeLevelCompletion,
  type LevelCategoryKey,
} from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ languageId: string }> },
) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { languageId } = await params;
  const userId = session.user.id;

  const language = await prisma.language.findUnique({
    where: { id: languageId },
    include: {
      levels: {
        orderBy: [{ category: "asc" }, { categoryLevelNumber: "asc" }, { levelNumber: "asc" }],
        select: {
          id: true,
          levelNumber: true,
          category: true,
          categoryLevelNumber: true,
        },
      },
    },
  });

  if (!language) {
    return NextResponse.json({ error: "Language not found" }, { status: 404 });
  }

  // Refresh stored snapshots before reading so the response always reflects
  // the latest lesson / quiz / assignment state.
  for (const lv of language.levels) {
    await recomputeLevelCompletion(prisma, userId, lv.id);
  }

  const completions = await prisma.levelCompletion.findMany({
    where: { userId, levelId: { in: language.levels.map((l) => l.id) } },
  });
  const byLevelId = new Map(completions.map((c) => [c.levelId, c]));

  const levels = language.levels.map((lv) => {
    const c = byLevelId.get(lv.id);
    return {
      id: lv.id,
      levelNumber: lv.levelNumber,
      category: lv.category as LevelCategory,
      categoryLevelNumber: lv.categoryLevelNumber,
      percent: c?.percent ?? 0,
      cleared: c?.cleared ?? false,
      lessonsPercent: c?.lessonsPercent ?? 0,
      quizBestScore: c?.quizBestScore ?? 0,
      assignmentsPercent: c?.assignmentsPercent ?? 0,
      clearedAt: c?.clearedAt ?? null,
    };
  });

  const byCategory: Record<
    LevelCategoryKey,
    { percent: number; totalLevels: number; clearedLevels: number }
  > = {
    BASIC: { percent: 0, totalLevels: 0, clearedLevels: 0 },
    MEDIUM: { percent: 0, totalLevels: 0, clearedLevels: 0 },
    ADVANCED: { percent: 0, totalLevels: 0, clearedLevels: 0 },
  };

  for (const key of LEVEL_CATEGORIES) {
    const inCat = levels.filter((l) => l.category === key);
    byCategory[key] = {
      percent: averagePercent(inCat.map((l) => l.percent)),
      totalLevels: inCat.length,
      clearedLevels: inCat.filter((l) => l.cleared).length,
    };
  }

  const overallPercent = averagePercent(levels.map((l) => l.percent));
  const allCleared = levels.length > 0 && levels.every((l) => l.cleared);

  return NextResponse.json({
    language: { id: language.id, name: language.name },
    overallPercent,
    allCleared,
    totalLevels: levels.length,
    clearedLevels: levels.filter((l) => l.cleared).length,
    byCategory,
    levels,
  });
}
