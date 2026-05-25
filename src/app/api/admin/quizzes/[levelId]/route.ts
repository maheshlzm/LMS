import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ levelId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { levelId } = await params;
  const level = await prisma.level.findUnique({
    where: { id: levelId },
    include: {
      quizzes: {
        include: { questions: { orderBy: { id: "asc" } } },
      },
    },
  });

  if (!level) {
    return NextResponse.json({ error: "Level not found." }, { status: 404 });
  }

  const quiz = level.quizzes[0] ?? null;
  if (!quiz) {
    return NextResponse.json({ quiz: null });
  }

  return NextResponse.json({
    quiz: {
      id: quiz.id,
      questions: quiz.questions.map((q) => ({
        question: q.question,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctAnswer: q.correctAnswer,
      })),
    },
  });
}
