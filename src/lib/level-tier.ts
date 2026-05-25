/** Difficulty bands for track level numbers (sample taxonomy for C and similar tracks). */
export type LevelTier = "beginner" | "intermediate" | "advanced";

export function levelTier(levelNumber: number): LevelTier {
  if (levelNumber >= 1 && levelNumber <= 3) return "beginner";
  if (levelNumber >= 4 && levelNumber <= 5) return "intermediate";
  return "advanced";
}

export function levelTierLabel(tier: LevelTier): string {
  switch (tier) {
    case "beginner":
      return "Beginner";
    case "intermediate":
      return "Intermediate";
    default:
      return "Advanced";
  }
}

export function levelTierDescription(tier: LevelTier): string {
  switch (tier) {
    case "beginner":
      return "Foundations — syntax, types, and simple I/O.";
    case "intermediate":
      return "Control flow, arrays, and structured problem solving.";
    default:
      return "Pointers, memory, modules, and larger programs.";
  }
}

const TIER_ORDER: LevelTier[] = ["beginner", "intermediate", "advanced"];

export function orderedTiers(): LevelTier[] {
  return TIER_ORDER;
}
