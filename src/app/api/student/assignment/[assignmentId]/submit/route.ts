import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import {
  executeWithJdoodle,
  isJdoodleConfigured,
  languageNameToJdoodle,
  normalizeProgramOutput,
} from "@/lib/jdoodle";
import { recomputeLevelCompletion } from "@/lib/level-score";
import { prisma } from "@/lib/prisma";

const PASS_SCORE = 60;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ assignmentId: string }> },
) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId } = await params;
  const userId = session.user.id;

  const assignment = await prisma.codingAssignment.findUnique({
    where: { id: assignmentId },
    include: {
      level: {
        include: {
          lessons: true,
          language: { select: { name: true } },
        },
      },
    },
  });
  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  const progresses = await prisma.userProgress.findMany({
    where: {
      userId,
      lessonId: { in: assignment.level.lessons.map((l) => l.id) },
      completed: true,
    },
  });
  const allLessonsDone =
    assignment.level.lessons.length > 0 &&
    progresses.length === assignment.level.lessons.length;
  if (!allLessonsDone) {
    return NextResponse.json(
      { error: "Complete all lessons first." },
      { status: 400 },
    );
  }

  const quiz = await prisma.quiz.findUnique({ where: { levelId: assignment.levelId } });
  if (!quiz) {
    return NextResponse.json({ error: "Quiz missing." }, { status: 400 });
  }

  const agg = await prisma.userQuizAttempt.aggregate({
    where: { userId, quizId: quiz.id },
    _max: { score: true },
  });
  if ((agg._max.score ?? 0) < PASS_SCORE) {
    return NextResponse.json(
      { error: `Score at least ${PASS_SCORE}% on the quiz first.` },
      { status: 400 },
    );
  }

  const body = (await req.json().catch(() => null)) as
    | { code?: string; stdin?: string }
    | null;

  const code = body?.code ?? "";
  const stdin = body?.stdin ?? "";

  if (!code.trim()) {
    return NextResponse.json({ error: "Code is required." }, { status: 400 });
  }

  if (!isJdoodleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Code execution is not configured on this server. Ask an administrator to set runtime credentials.",
      },
      { status: 503 },
    );
  }

  const spec = languageNameToJdoodle(assignment.level.language.name);
  const run = await executeWithJdoodle({
    script: code,
    stdin,
    language: spec.language,
    versionIndex: spec.versionIndex,
  });

  if (!run.ok) {
    return NextResponse.json(
      {
        error: run.message || "Code execution request failed.",
        details: run.raw,
      },
      { status: 502 },
    );
  }

  const stdoutNorm = normalizeProgramOutput(run.stdout);
  const expectedNorm = normalizeProgramOutput(assignment.expectedOutput);
  const passed = stdoutNorm === expectedNorm;

  const storedOutput = [run.stdout, run.stderr, run.compileOutput]
    .map((s) => s.trim())
    .filter(Boolean)
    .join("\n---\n");

  await prisma.assignmentSubmission.create({
    data: {
      userId,
      codingAssignmentId: assignment.id,
      code,
      output: storedOutput || stdoutNorm,
      passed,
    },
  });

  const levelScore = await recomputeLevelCompletion(
    prisma,
    userId,
    assignment.levelId,
  );

  return NextResponse.json({
    passed,
    expected: assignment.expectedOutput,
    stdout: run.stdout,
    stderr: run.stderr,
    compileOutput: run.compileOutput,
    levelScore,
  });
}
