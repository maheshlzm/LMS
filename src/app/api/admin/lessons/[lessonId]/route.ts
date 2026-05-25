import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await params;
  const body = (await req.json().catch(() => null)) as
    | { title?: string; content?: string; order?: number }
    | null;

  const existing = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!existing) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  const title =
    typeof body?.title === "string" ? body.title.trim() : undefined;
  const content =
    typeof body?.content === "string" ? body.content.trim() : undefined;
  const order =
    typeof body?.order === "number" && Number.isFinite(body.order)
      ? Math.trunc(body.order)
      : undefined;

  if (
    title === undefined &&
    content === undefined &&
    order === undefined
  ) {
    return NextResponse.json(
      { error: "Provide at least one of title, content, or order." },
      { status: 400 },
    );
  }
  if (title !== undefined && title.length === 0) {
    return NextResponse.json(
      { error: "Title cannot be empty." },
      { status: 400 },
    );
  }
  if (content !== undefined && content.length === 0) {
    return NextResponse.json(
      { error: "Content cannot be empty." },
      { status: 400 },
    );
  }

  try {
    const lesson = await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(content !== undefined ? { content } : {}),
        ...(order !== undefined ? { order } : {}),
      },
      select: { id: true, title: true, content: true, order: true },
    });
    return NextResponse.json({ lesson });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not update lesson (another lesson likely already uses that order).",
      },
      { status: 409 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await params;
  const existing = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!existing) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  await prisma.lesson.delete({ where: { id: lessonId } });
  return NextResponse.json({ ok: true });
}
