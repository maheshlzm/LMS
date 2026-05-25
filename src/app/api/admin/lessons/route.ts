import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const levelId = (url.searchParams.get("levelId") || "").trim();
  if (!levelId) {
    return NextResponse.json(
      { error: "levelId query param is required." },
      { status: 400 },
    );
  }

  const level = await prisma.level.findUnique({ where: { id: levelId } });
  if (!level) {
    return NextResponse.json({ error: "Level not found." }, { status: 404 });
  }

  const lessons = await prisma.lesson.findMany({
    where: { levelId },
    orderBy: { order: "asc" },
    select: { id: true, title: true, content: true, order: true },
  });

  return NextResponse.json({ lessons });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as
    | { levelId?: string; title?: string; content?: string; order?: number }
    | null;

  const levelId = body?.levelId || "";
  const title = (body?.title || "").trim();
  const content = (body?.content || "").trim();
  const order = body?.order;

  if (!levelId || !title || !content || typeof order !== "number") {
    return NextResponse.json(
      { error: "levelId, title, content, and order are required." },
      { status: 400 },
    );
  }

  try {
    const lesson = await prisma.lesson.create({
      data: { levelId, title, content, order },
    });
    return NextResponse.json({ lesson }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not create lesson (duplicate order?)." },
      { status: 409 },
    );
  }
}
