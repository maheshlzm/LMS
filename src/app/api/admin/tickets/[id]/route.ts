import { TicketStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

const STATUSES: TicketStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const statusRaw =
    typeof body === "object" && body !== null && "status" in body
      ? String((body as { status: unknown }).status).trim()
      : "";

  if (!STATUSES.includes(statusRaw as TicketStatus)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const status = statusRaw as TicketStatus;

  try {
    const ticket = await prisma.supportTicket.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ ticket });
  } catch {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }
}
