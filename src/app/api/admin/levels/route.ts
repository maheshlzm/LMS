import { LevelCategory, Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_CATEGORIES: LevelCategory[] = [
  LevelCategory.BASIC,
  LevelCategory.MEDIUM,
  LevelCategory.ADVANCED,
];

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as
    | {
        languageId?: string;
        levelNumber?: number;
        category?: string;
        categoryLevelNumber?: number;
      }
    | null;

  const languageId = body?.languageId || "";
  const levelNumber = body?.levelNumber;
  if (!languageId || typeof levelNumber !== "number") {
    return NextResponse.json(
      { error: "languageId and levelNumber are required." },
      { status: 400 },
    );
  }

  const rawCategory = (body?.category || "BASIC").toUpperCase();
  if (!ALLOWED_CATEGORIES.includes(rawCategory as LevelCategory)) {
    return NextResponse.json(
      { error: "category must be one of BASIC, MEDIUM, ADVANCED." },
      { status: 400 },
    );
  }
  const category = rawCategory as LevelCategory;

  // The DB also enforces a unique (languageId, category, categoryLevelNumber). If the
  // admin doesn't pick a number explicitly, slot the new level after the current max
  // for that tier so the constraint never accidentally collides on the default value of 1.
  let categoryLevelNumber = body?.categoryLevelNumber;
  if (typeof categoryLevelNumber !== "number" || categoryLevelNumber <= 0) {
    const max = await prisma.level.aggregate({
      where: { languageId, category },
      _max: { categoryLevelNumber: true },
    });
    categoryLevelNumber = (max._max.categoryLevelNumber ?? 0) + 1;
  }

  try {
    const level = await prisma.level.create({
      data: { languageId, levelNumber, category, categoryLevelNumber },
    });
    return NextResponse.json({ level }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const target = (err.meta?.target ?? []) as string[];
      const isCategoryClash = target.includes("category");
      return NextResponse.json(
        {
          error: isCategoryClash
            ? `Level ${categoryLevelNumber} already exists in the ${category} tier for this language.`
            : `Level ${levelNumber} already exists for this language.`,
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Could not create level." },
      { status: 500 },
    );
  }
}
