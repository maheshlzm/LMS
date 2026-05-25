import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ languageId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { languageId } = await params;
  const language = await prisma.language.findUnique({
    where: { id: languageId },
    include: {
      levels: { orderBy: { levelNumber: "asc" } },
    },
  });

  if (!language) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ language });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ languageId: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { languageId } = await params;

  try {
    await prisma.language.delete({ where: { id: languageId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Language not found or could not be deleted." },
      { status: 404 },
    );
  }
}
