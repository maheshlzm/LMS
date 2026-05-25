import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

type IncomingQuestion = {
  question?: unknown;
  optionA?: unknown;
  optionB?: unknown;
  optionC?: unknown;
  optionD?: unknown;
  correctAnswer?: unknown;
};

const ALLOWED_ANSWERS = new Set(["A", "B", "C", "D"]);

function normalizeQuestions(raw: unknown):
  | {
      ok: true;
      questions: {
        question: string;
        optionA: string;
        optionB: string;
        optionC: string;
        optionD: string;
        correctAnswer: string;
      }[];
    }
  | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Provide at least one question." };
  }

  const cleaned: {
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
  }[] = [];

  for (let i = 0; i < raw.length; i++) {
    const q = raw[i] as IncomingQuestion;
    const question = typeof q.question === "string" ? q.question.trim() : "";
    const optionA = typeof q.optionA === "string" ? q.optionA.trim() : "";
    const optionB = typeof q.optionB === "string" ? q.optionB.trim() : "";
    const optionC = typeof q.optionC === "string" ? q.optionC.trim() : "";
    const optionD = typeof q.optionD === "string" ? q.optionD.trim() : "";
    const correctAnswer =
      typeof q.correctAnswer === "string" ? q.correctAnswer.trim().toUpperCase() : "";

    if (!question || !optionA || !optionB || !optionC || !optionD) {
      return {
        ok: false,
        error: `Question ${i + 1}: question and all four options are required.`,
      };
    }
    if (!ALLOWED_ANSWERS.has(correctAnswer)) {
      return {
        ok: false,
        error: `Question ${i + 1}: correctAnswer must be A, B, C, or D.`,
      };
    }

    cleaned.push({ question, optionA, optionB, optionC, optionD, correctAnswer });
  }

  return { ok: true, questions: cleaned };
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as
    | { levelId?: string; questions?: unknown; replace?: boolean }
    | null;

  const levelId = body?.levelId?.toString().trim() || "";
  if (!levelId) {
    return NextResponse.json({ error: "levelId is required." }, { status: 400 });
  }

  const parsed = normalizeQuestions(body?.questions);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const level = await prisma.level.findUnique({ where: { id: levelId } });
  if (!level) {
    return NextResponse.json({ error: "Level not found." }, { status: 404 });
  }

  const existing = await prisma.quiz.findUnique({ where: { levelId } });
  if (existing) {
    if (!body?.replace) {
      return NextResponse.json(
        {
          error:
            "This level already has a quiz. Resend with replace=true to overwrite (this also clears previous student attempts).",
        },
        { status: 409 },
      );
    }
    // Cascade-delete removes questions and attempts for the old quiz.
    await prisma.quiz.delete({ where: { id: existing.id } });
  }

  const quiz = await prisma.quiz.create({
    data: {
      levelId,
      questions: { create: parsed.questions },
    },
    include: { questions: true },
  });

  return NextResponse.json({ quiz }, { status: 201 });
}
