import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tickets = await prisma.supportTicket.findMany({
    where: { studentId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      subject: true,
      body: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({ tickets });
}

export async function POST(req: Request) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const subject = typeof body === "object" && body !== null && "subject" in body
    ? String((body as { subject: unknown }).subject).trim()
    : "";
  const text = typeof body === "object" && body !== null && "body" in body
    ? String((body as { body: unknown }).body).trim()
    : "";

  if (!subject || subject.length > 200) {
    return NextResponse.json({ error: "Subject is required (max 200 characters)." }, { status: 400 });
  }
  if (!text || text.length > 12_000) {
    return NextResponse.json({ error: "Description is required (max 12,000 characters)." }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.create({
    data: {
      subject,
      body: text,
      studentId: session.user.id,
    },
    select: {
      id: true,
      subject: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ticket }, { status: 201 });
}
