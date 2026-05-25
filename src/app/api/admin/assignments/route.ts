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

  const assignmentsRaw = await prisma.codingAssignment.findMany({
    where: { levelId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      sortOrder: true,
      title: true,
      description: true,
      starterCode: true,
      expectedOutput: true,
      timeLimit: true,
      _count: { select: { submissions: true } },
    },
  });

  const assignments = assignmentsRaw.map((a) => ({
    id: a.id,
    sortOrder: a.sortOrder,
    title: a.title,
    description: a.description,
    starterCode: a.starterCode,
    expectedOutput: a.expectedOutput,
    timeLimit: a.timeLimit,
    submissionCount: a._count.submissions,
  }));

  return NextResponse.json({ assignments });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as
    | {
        levelId?: string;
        title?: string;
        description?: string;
        starterCode?: string;
        expectedOutput?: string;
        timeLimit?: number | null;
        sortOrder?: number;
      }
    | null;

  const levelId = body?.levelId || "";
  const title = (body?.title || "").trim();
  const description = (body?.description || "").trim();
  const starterCode = body?.starterCode ?? "";
  const expectedOutput = (body?.expectedOutput || "").trim();

  if (!levelId || !title || !description || !expectedOutput) {
    return NextResponse.json(
      { error: "levelId, title, description, and expectedOutput are required." },
      { status: 400 },
    );
  }

  const maxOrder = await prisma.codingAssignment.aggregate({
    where: { levelId },
    _max: { sortOrder: true },
  });
  const sortOrder =
    typeof body?.sortOrder === "number" && body.sortOrder > 0
      ? body.sortOrder
      : (maxOrder._max.sortOrder ?? 0) + 1;

  const clash = await prisma.codingAssignment.findUnique({
    where: { levelId_sortOrder: { levelId, sortOrder } },
  });
  if (clash) {
    return NextResponse.json(
      { error: `This level already has an assignment with sortOrder ${sortOrder}.` },
      { status: 409 },
    );
  }

  const assignment = await prisma.codingAssignment.create({
    data: {
      levelId,
      sortOrder,
      title,
      description,
      starterCode,
      expectedOutput,
      timeLimit: body?.timeLimit ?? null,
    },
  });

  return NextResponse.json({ assignment }, { status: 201 });
}
