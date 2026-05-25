import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const languages = await prisma.language.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      levels: {
        orderBy: { levelNumber: "asc" },
        select: { id: true, levelNumber: true },
      },
    },
  });

  return NextResponse.json({ languages });
}
