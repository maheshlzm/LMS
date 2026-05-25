import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type CSamplePack = {
  lessons: { order: number; title: string; content: string }[];
  quiz: {
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
  }[];
  assignments: {
    sortOrder: number;
    title: string;
    description: string;
    starterCode: string;
    expectedOutput: string;
  }[];
};

const C_SAMPLE_CURRICULUM = JSON.parse(
  readFileSync(path.join(__dirname, "data", "c-curriculum.json"), "utf8"),
) as Record<string, CSamplePack>;

const MIN_LEVELS = 2;

const LANGUAGE_CATALOG: Array<{
  name: string;
  shortDescription: string;
  coverImageUrl: string;
}> = [
  {
    name: "C",
    shortDescription: "Systems programming, memory, and the foundation for embedded work.",
    coverImageUrl: "/tracks/track-c.png",
  },
  {
    name: "C++",
    shortDescription: "Classes, RAII, STL, and modern patterns for robust applications.",
    coverImageUrl: "/tracks/track-cpp.png",
  },
  {
    name: "Embedded C",
    shortDescription: "Registers, peripherals, and constraints of real hardware.",
    coverImageUrl: "/tracks/track-embedded.png",
  },
  {
    name: "Python",
    shortDescription: "Readable syntax, rapid prototyping, and a huge ecosystem.",
    coverImageUrl: "/tracks/track-python.png",
  },
];

function starterForLanguage(langName: string) {
  switch (langName) {
    case "Python":
      return 'print("YOUR_OUTPUT_HERE")\n';
    case "C++":
      return '#include <iostream>\nint main() { std::cout << "YOUR_OUTPUT_HERE"; return 0; }\n';
    default:
      return '#include <stdio.h>\nint main(void) { puts("YOUR_OUTPUT_HERE"); return 0; }\n';
  }
}

function sampleLessons(langName: string, levelNum: number) {
  if (levelNum === 1) {
    return [
      {
        order: 1,
        title: `Orientation — why ${langName}?`,
        content: `Welcome to ${langName}. In this level you will set up your toolchain, run a minimal program, and learn how this LMS unlocks lessons → quiz → coding assignment.\n\nFocus: environment + mental model.`,
      },
      {
        order: 2,
        title: "Your first build & run",
        content:
          "Create a tiny program that prints a greeting. Verify compile/run (or interpret) on your machine. In assignments you will match exact stdout.",
      },
      {
        order: 3,
        title: "Syntax & entry point",
        content: `Cover how ${langName} programs start execution, basic statements, and where your code should live for the auto-grader.`,
      },
      {
        order: 4,
        title: "Variables & types (intro)",
        content:
          "Integers, strings, and simple expressions. Prefer clear names; avoid clever one-liners in early labs.",
      },
      {
        order: 5,
        title: "Reading errors & debugging",
        content:
          "Parse compiler/interpreter errors. Fix one issue at a time. This skill matters more than memorizing syntax.",
      },
    ];
  }
  return [
    {
      order: 1,
      title: "Control flow",
      content: `Branches and loops in ${langName}. Practice translating requirements into structured code.`,
    },
    {
      order: 2,
      title: "Functions & reuse",
      content:
        "Extract helpers, reduce duplication, and document pre/post conditions for non-trivial routines.",
    },
    {
      order: 3,
      title: "Data aggregates",
      content:
        "Arrays/lists and simple structs/classes (as applicable). Prefer bounded loops over magic numbers.",
    },
    {
      order: 4,
      title: "I/O & formatting",
      content:
        "stdin/stdout and edge cases. Assignment grading uses exact stdout matches unless noted otherwise.",
    },
    {
      order: 5,
      title: "Level recap lab",
      content:
        "Mini review tying patterns together. After this lesson, unlock the quiz; 60%+ opens the coding task.",
    },
  ];
}

async function createLevelBundle(
  lang: { id: string; name: string },
  levelNum: number,
) {
  const level = await prisma.level.create({
    data: { languageId: lang.id, levelNumber: levelNum },
  });

  const lessons = sampleLessons(lang.name, levelNum);
  for (const L of lessons) {
    await prisma.lesson.create({
      data: {
        levelId: level.id,
        order: L.order,
        title: L.title,
        content: L.content,
      },
    });
  }

  const quiz = await prisma.quiz.create({
    data: { levelId: level.id },
  });

  const topics = [
    "semantics",
    "toolchain",
    "debugging",
    "control flow",
    "types",
    "memory basics",
    "API usage",
    "testing",
    "style",
    "performance intuition",
  ];

  for (let q = 1; q <= 5; q++) {
    const correct = (["A", "B", "C", "D"] as const)[(q - 1) % 4];
    await prisma.quizQuestion.create({
      data: {
        quizId: quiz.id,
        question: `${lang.name} · L${levelNum} — Which statement best fits "${topics[(q + levelNum) % topics.length]}" for this track?`,
        optionA: "A — Prefer small, testable steps",
        optionB: "B — Optimize before correctness",
        optionC: "C — Ignore compiler warnings",
        optionD: "D — Skip running locally",
        correctAnswer: correct,
      },
    });
  }

  const expected = `HELLO_${lang.name.replace(/\s+/g, "_")}_L${levelNum}`;
  await prisma.codingAssignment.create({
    data: {
      levelId: level.id,
      sortOrder: 1,
      title: `${lang.name} · Level ${levelNum} — stdout lab`,
      description:
        "Write a program whose stdout matches the expected string exactly (no extra spaces or lines).",
      starterCode: starterForLanguage(lang.name),
      expectedOutput: expected,
      timeLimit: 30,
    },
  });
}

async function replaceCSampleLevelContent(levelId: string, levelNumber: number) {
  const pack = C_SAMPLE_CURRICULUM[String(levelNumber)];
  if (!pack) return;

  await prisma.assignmentSubmission.deleteMany({
    where: { codingAssignment: { levelId } },
  });
  await prisma.codingAssignment.deleteMany({ where: { levelId } });
  await prisma.lesson.deleteMany({ where: { levelId } });

  let quiz = await prisma.quiz.findUnique({ where: { levelId } });
  if (quiz) {
    await prisma.quizQuestion.deleteMany({ where: { quizId: quiz.id } });
  } else {
    quiz = await prisma.quiz.create({ data: { levelId } });
  }

  for (const L of pack.lessons) {
    await prisma.lesson.create({
      data: {
        levelId,
        order: L.order,
        title: L.title,
        content: L.content,
      },
    });
  }
  for (const q of pack.quiz) {
    await prisma.quizQuestion.create({
      data: {
        quizId: quiz.id,
        question: q.question,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctAnswer: q.correctAnswer,
      },
    });
  }
  for (const a of pack.assignments) {
    await prisma.codingAssignment.create({
      data: {
        levelId,
        sortOrder: a.sortOrder,
        title: a.title,
        description: a.description,
        starterCode: a.starterCode,
        expectedOutput: a.expectedOutput,
        timeLimit: 30,
      },
    });
  }
}

async function ensureCSampleLevels10() {
  const c = await prisma.language.findUnique({ where: { name: "C" } });
  if (!c) return;
  for (let n = 1; n <= 10; n++) {
    let level = await prisma.level.findUnique({
      where: {
        languageId_levelNumber: { languageId: c.id, levelNumber: n },
      },
    });
    if (!level) {
      level = await prisma.level.create({
        data: { languageId: c.id, levelNumber: n },
      });
    }
    await replaceCSampleLevelContent(level.id, n);
    console.log(`Seed: C level ${n} — sample lessons, 5 MCQs, 2 coding labs.`);
  }
}

async function ensureMinimumLevels(lang: {
  id: string;
  name: string;
}) {
  for (let levelNum = 1; levelNum <= MIN_LEVELS; levelNum++) {
    const existing = await prisma.level.findUnique({
      where: {
        languageId_levelNumber: {
          languageId: lang.id,
          levelNumber: levelNum,
        },
      },
    });
    if (existing) continue;
    await createLevelBundle(lang, levelNum);
    console.log(`Seed: created ${lang.name} level ${levelNum} (lessons, quiz, assignment).`);
  }
}

async function main() {
  const adminHash = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@lms.com" },
    update: { password: adminHash, role: "ADMIN", name: "Admin" },
    create: {
      email: "admin@lms.com",
      name: "Admin",
      password: adminHash,
      role: "ADMIN",
    },
  });

  for (const cfg of LANGUAGE_CATALOG) {
    await prisma.language.upsert({
      where: { name: cfg.name },
      create: {
        name: cfg.name,
        shortDescription: cfg.shortDescription,
        coverImageUrl: cfg.coverImageUrl,
      },
      update: {
        shortDescription: cfg.shortDescription,
        coverImageUrl: cfg.coverImageUrl,
      },
    });
  }

  const allLangs = await prisma.language.findMany({ orderBy: { name: "asc" } });
  for (const lang of allLangs) {
    await ensureMinimumLevels(lang);
  }

  await ensureCSampleLevels10();

  console.log(
    "Seed: admin ensured; catalog upserted; min 2 levels per language where missing; C track has 10 levels with beginner→advanced sample content (re-run replaces C level payloads).",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
