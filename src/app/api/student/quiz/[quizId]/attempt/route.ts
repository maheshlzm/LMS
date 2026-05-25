import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import { recomputeLevelCompletion } from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

type StoredQuestion = {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
};

function correctOptionText(q: StoredQuestion): string {
  switch (q.correctAnswer.toUpperCase()) {
    case "A":
      return q.optionA;
    case "B":
      return q.optionB;
    case "C":
      return q.optionC;
    case "D":
      return q.optionD;
    default:
      return "";
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ quizId: string }> },
) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { quizId } = await params;
  const userId = session.user.id;

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      level: { include: { lessons: true } },
      questions: true,
    },
  });
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }

  const progresses = await prisma.userProgress.findMany({
    where: {
      userId,
      lessonId: { in: quiz.level.lessons.map((l) => l.id) },
      completed: true,
    },
  });
  const allDone =
    quiz.level.lessons.length > 0 &&
    progresses.length === quiz.level.lessons.length;
  if (!allDone) {
    return NextResponse.json(
      { error: "Complete all lessons before the quiz." },
      { status: 400 },
    );
  }

  const body = (await req.json().catch(() => null)) as
    | { answers?: Record<string, string> }
    | null;
  const answers = body?.answers ?? {};

  let correct = 0;
  const results = quiz.questions.map((q) => {
    const correctText = correctOptionText(q);
    const chosen = (answers[q.id] ?? "").toString().trim();
    const isRight = chosen.length > 0 && chosen === correctText;
    if (isRight) correct += 1;
    return {
      questionId: q.id,
      question: q.question,
      chosen,
      correctAnswer: correctText,
      isRight,
    };
  });

  const score =
    quiz.questions.length === 0
      ? 0
      : Math.round((correct / quiz.questions.length) * 100);

  await prisma.userQuizAttempt.create({
    data: { userId, quizId, score },
  });

  const levelScore = await recomputeLevelCompletion(
    prisma,
    userId,
    quiz.level.id,
  );

  return NextResponse.json({
    score,
    correct,
    total: quiz.questions.length,
    results,
    levelScore,
  });
}
