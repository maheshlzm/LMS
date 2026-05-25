/** Default cover art in `public/tracks/` when DB has no `coverImageUrl`. */
export const LANGUAGE_COVER_FALLBACK: Record<string, string> = {
  C: "/tracks/track-c.png",
  "C++": "/tracks/track-cpp.png",
  "Embedded C": "/tracks/track-embedded.png",
  Python: "/tracks/track-python.png",
};

const GENERIC_COVER = "/tracks/track-java.png";

export function resolveLanguageCover(name: string, stored: string | null): string {
  if (stored && stored.trim()) return stored.trim();
  return LANGUAGE_COVER_FALLBACK[name] ?? GENERIC_COVER;
}

export function resolveLanguageBlurb(
  name: string,
  stored: string | null,
): string {
  if (stored && stored.trim()) return stored.trim();
  return `${name} track · levels, quizzes, and coding labs`;
}
