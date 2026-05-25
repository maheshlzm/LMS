import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const languages = await prisma.language.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { levels: true } } },
  });

  return NextResponse.json({ languages });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { name?: string } | null;
  const name = (body?.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  try {
    const language = await prisma.language.create({ data: { name } });
    return NextResponse.json({ language }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Language already exists or invalid." },
      { status: 409 },
    );
  }
}
