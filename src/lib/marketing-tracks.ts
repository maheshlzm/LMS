import { LANGUAGE_COVER_FALLBACK } from "@/lib/language-visuals";

export type MarketingTrack = {
  slug: string;
  name: string;
  description: string;
  coverUrl: string;
  levelLabel: string;
  highlights: string[];
};

/** Public marketing copy for core tracks (mirrors catalog themes / dashboard cards). */
export const MARKETING_TRACKS: MarketingTrack[] = [
  {
    slug: "c",
    name: "C",
    description:
      "Low-level control, memory, and idioms used everywhere in firmware and operating systems.",
    coverUrl: LANGUAGE_COVER_FALLBACK.C,
    levelLabel: "10 levels",
    highlights: ["Pointers & memory", "Quizzes & labs", "Progress in your dashboard"],
  },
  {
    slug: "cpp",
    name: "C++",
    description:
      "Modern C++ for performance-critical code: RAII, templates, and embedded-friendly patterns.",
    coverUrl: LANGUAGE_COVER_FALLBACK["C++"],
    levelLabel: "10 levels",
    highlights: ["OOP & templates", "Assignments", "Interview-style depth"],
  },
  {
    slug: "python",
    name: "Python",
    description:
      "Readable, productive scripting—automation, tooling, and prototyping next to your C/C++ stack.",
    coverUrl: LANGUAGE_COVER_FALLBACK.Python,
    levelLabel: "10 levels",
    highlights: ["Fast feedback loops", "Structured modules", "Reports & attempts tracked"],
  },
  {
    slug: "embedded-c",
    name: "Embedded C",
    description:
      "Hardware-aware C for microcontrollers: registers, peripherals, and real-world constraints.",
    coverUrl: LANGUAGE_COVER_FALLBACK["Embedded C"],
    levelLabel: "10 levels",
    highlights: ["MCU-oriented paths", "Hands-on tasks", "Performance & profile"],
  },
];
