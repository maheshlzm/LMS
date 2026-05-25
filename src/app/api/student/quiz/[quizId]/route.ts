import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET(
  _req: Request,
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
    return NextResponse.json({ error: "Not found" }, { status: 404 });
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
      { error: "Complete all lessons first." },
      { status: 403 },
    );
  }

  // Independent shuffle per request → every student, every refresh sees a new
  // question order and a new option order. We expose only the option texts; the
  // server compares the chosen text against the correct text on submit, so
  // re-ordering A/B/C/D in the UI cannot break grading.
  const orderedQuestions = shuffle(quiz.questions).map((q) => ({
    id: q.id,
    question: q.question,
    options: shuffle([q.optionA, q.optionB, q.optionC, q.optionD]),
  }));

  return NextResponse.json({ quizId: quiz.id, questions: orderedQuestions });
}
