import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ assignmentId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId } = await params;
  const body = (await req.json().catch(() => null)) as
    | {
        title?: string;
        description?: string;
        starterCode?: string;
        expectedOutput?: string;
        timeLimit?: number | null;
        sortOrder?: number;
      }
    | null;

  const existing = await prisma.codingAssignment.findUnique({
    where: { id: assignmentId },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Assignment not found." },
      { status: 404 },
    );
  }

  const title =
    typeof body?.title === "string" ? body.title.trim() : undefined;
  const description =
    typeof body?.description === "string" ? body.description.trim() : undefined;
  const starterCode =
    typeof body?.starterCode === "string" ? body.starterCode : undefined;
  const expectedOutput =
    typeof body?.expectedOutput === "string"
      ? body.expectedOutput.trim()
      : undefined;
  const sortOrder =
    typeof body?.sortOrder === "number" && Number.isFinite(body.sortOrder)
      ? Math.trunc(body.sortOrder)
      : undefined;
  let timeLimit: number | null | undefined = undefined;
  if (body && "timeLimit" in body) {
    if (body.timeLimit === null) timeLimit = null;
    else if (typeof body.timeLimit === "number" && Number.isFinite(body.timeLimit))
      timeLimit = Math.trunc(body.timeLimit);
  }

  if (
    title === undefined &&
    description === undefined &&
    starterCode === undefined &&
    expectedOutput === undefined &&
    sortOrder === undefined &&
    timeLimit === undefined
  ) {
    return NextResponse.json(
      { error: "Provide at least one field to update." },
      { status: 400 },
    );
  }
  if (title !== undefined && title.length === 0) {
    return NextResponse.json(
      { error: "Title cannot be empty." },
      { status: 400 },
    );
  }
  if (description !== undefined && description.length === 0) {
    return NextResponse.json(
      { error: "Description cannot be empty." },
      { status: 400 },
    );
  }
  if (expectedOutput !== undefined && expectedOutput.length === 0) {
    return NextResponse.json(
      { error: "Expected output cannot be empty." },
      { status: 400 },
    );
  }
  if (sortOrder !== undefined && sortOrder < 1) {
    return NextResponse.json(
      { error: "Sort order must be 1 or greater." },
      { status: 400 },
    );
  }

  try {
    const assignment = await prisma.codingAssignment.update({
      where: { id: assignmentId },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(starterCode !== undefined ? { starterCode } : {}),
        ...(expectedOutput !== undefined ? { expectedOutput } : {}),
        ...(sortOrder !== undefined ? { sortOrder } : {}),
        ...(timeLimit !== undefined ? { timeLimit } : {}),
      },
      select: {
        id: true,
        sortOrder: true,
        title: true,
        description: true,
        starterCode: true,
        expectedOutput: true,
        timeLimit: true,
      },
    });
    return NextResponse.json({ assignment });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not update assignment (another lab likely already uses that sort order).",
      },
      { status: 409 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ assignmentId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId } = await params;
  const existing = await prisma.codingAssignment.findUnique({
    where: { id: assignmentId },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Assignment not found." },
      { status: 404 },
    );
  }

  // The `AssignmentSubmission → CodingAssignment` relation cascades on delete,
  // so past student submissions for this lab are removed automatically.
  await prisma.codingAssignment.delete({ where: { id: assignmentId } });
  return NextResponse.json({ ok: true });
}
