/** Local-time greeting label (use on client with `new Date()`). */
export function getTimeGreeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function firstNameFromUser(name: string | null | undefined, email: string | null | undefined): string {
  const n = (name || "").trim();
  if (n) return n.split(/\s+/)[0] || n;
  const e = (email || "").split("@")[0]?.trim();
  if (e) return e.charAt(0).toUpperCase() + e.slice(1).toLowerCase();
  return " there";
}
