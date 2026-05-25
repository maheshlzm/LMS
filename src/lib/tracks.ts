export type TrackKey = "c" | "cpp" | "java";

export type Track = {
  key: TrackKey;
  name: string;
  description: string;
  href: string;
};

export const TRACKS: Track[] = [
  {
    key: "c",
    name: "C",
    description: "Pointers, memory, and low-level fundamentals.",
    href: "/candidate/c",
  },
  {
    key: "cpp",
    name: "C++",
    description: "Modern C++ for embedded and systems work.",
    href: "/candidate/cpp",
  },
  {
    key: "java",
    name: "Java",
    description: "OOP + problem solving + backend fundamentals.",
    href: "/candidate/java",
  },
];

export const TRACK_STORAGE_KEY = "lms_track_v1";

