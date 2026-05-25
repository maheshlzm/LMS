/** Match language name or any level (e.g. "3", "level 3"). */
export function learnerCatalogMatchesLanguage(
  lang: { name: string; levels: { levelNumber: number }[] },
  qRaw: string,
): boolean {
  const q = qRaw.trim().toLowerCase();
  if (!q) return true;
  if (lang.name.toLowerCase().includes(q)) return true;
  const levelNumPart = q.replace(/^level\s*/i, "").trim();
  return lang.levels.some((lv) => {
    const num = String(lv.levelNumber);
    const label = `level ${lv.levelNumber}`;
    if (label.includes(q)) return true;
    if (levelNumPart && num === levelNumPart) return true;
    if (q === num) return true;
    return false;
  });
}

export function learnerNavMatchesSidebarLink(
  kind: "dashboard" | "performance" | "profile" | "support" | "playground",
  qRaw: string,
): boolean {
  const q = qRaw.trim().toLowerCase();
  if (!q) return true;
  const map: Record<string, string[]> = {
    dashboard: ["dashboard", "home", "overview", "start"],
    performance: ["performance", "progress", "activity", "chart", "stats", "analytics", "report"],
    profile: ["profile", "account", "settings", "user", "email"],
    support: ["support", "ticket", "tickets", "help", "issue", "issues", "bug", "helpdesk", "desk"],
    playground: ["playground", "sandbox", "ide", "editor", "try", "compiler", "run"],
  };
  return map[kind].some((word) => word.includes(q) || q.includes(word));
}
