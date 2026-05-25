import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import { recomputeLevelCompletion } from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await params;
  const userId = session.user.id;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
  });
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const earlier = await prisma.lesson.findMany({
    where: { levelId: lesson.levelId, order: { lt: lesson.order } },
    orderBy: { order: "asc" },
  });

  for (const e of earlier) {
    const p = await prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId: e.id } },
    });
    if (!p?.completed) {
      return NextResponse.json(
        { error: "Complete earlier lessons first." },
        { status: 400 },
      );
    }
  }

  await prisma.userProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, completed: true },
    update: { completed: true },
  });

  const score = await recomputeLevelCompletion(prisma, userId, lesson.levelId);

  return NextResponse.json({ ok: true, levelScore: score });
}
