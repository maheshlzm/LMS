"use client";

import { useTheme } from "next-themes";

export function useChartPalette() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return {
    dark,
    grid: dark ? "rgba(148,163,184,0.15)" : "rgba(148,163,184,0.35)",
    axis: dark ? "#94a3b8" : "#64748b",
    label: dark ? "#cbd5e1" : "#475569",
    tooltipBg: dark ? "rgba(15,23,42,0.95)" : "rgba(255,255,255,0.98)",
    tooltipBorder: dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)",
    pieColors: dark
      ? ["#38bdf8", "#818cf8", "#34d399", "#fbbf24", "#fb7185", "#c084fc"]
      : ["#0056d2", "#0ea5e9", "#059669", "#d97706", "#dc2626", "#7c3aed"],
  };
}
