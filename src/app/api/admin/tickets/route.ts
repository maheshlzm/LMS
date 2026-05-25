import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tickets = await prisma.supportTicket.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      subject: true,
      body: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      student: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return NextResponse.json({ tickets });
}
