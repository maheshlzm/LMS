"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { useChartPalette } from "./chart-theme";

export type PieDatum = { name: string; value: number };

export function LmsPieChart({
  title,
  data,
  emptyHint,
  height = 280,
}: {
  title: string;
  data: PieDatum[];
  emptyHint?: string;
  height?: number;
}) {
  const p = useChartPalette();
  const total = data.reduce((s, d) => s + d.value, 0);
  const visible = data.filter((d) => d.value > 0);

  if (total === 0) {
    return (
      <div className="w-full">
        <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        <div
          className="flex items-center justify-center rounded-lg border border-dashed border-slate-200/90 text-sm text-slate-500 dark:border-white/15 dark:text-slate-400"
          style={{ height }}
        >
          {emptyHint ?? "No data to display yet."}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={54}
              outerRadius={88}
              paddingAngle={2}
              labelLine={false}
              strokeWidth={1}
              animationDuration={600}
            >
              {visible.map((_, i) => (
                <Cell key={`c-${i}`} fill={p.pieColors[i % p.pieColors.length]!} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: p.tooltipBg,
                border: `1px solid ${p.tooltipBorder}`,
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", color: p.label }}
              formatter={(v) => <span className="text-slate-600 dark:text-slate-300">{v}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
