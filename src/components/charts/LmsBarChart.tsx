"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useChartPalette } from "./chart-theme";

export type BarDatum = { name: string; value: number };

export function LmsBarChart({
  title,
  data,
  valueLabel = "Count",
  height = 280,
}: {
  title: string;
  data: BarDatum[];
  valueLabel?: string;
  height?: number;
}) {
  const p = useChartPalette();

  if (data.length === 0) {
    return (
      <div className="flex h-[200px] flex-col rounded-lg border border-dashed border-slate-200/90 p-4 dark:border-white/15">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p className="mt-auto text-center text-sm text-slate-500 dark:text-slate-400">No data to chart yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={p.grid} vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: p.axis, fontSize: 11 }}
              axisLine={{ stroke: p.grid }}
              tickLine={{ stroke: p.grid }}
              interval={0}
              angle={-18}
              textAnchor="end"
              height={56}
            />
            <YAxis
              tick={{ fill: p.axis, fontSize: 11 }}
              axisLine={{ stroke: p.grid }}
              tickLine={{ stroke: p.grid }}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: p.dark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.04)" }}
              contentStyle={{
                background: p.tooltipBg,
                border: `1px solid ${p.tooltipBorder}`,
                borderRadius: "8px",
                fontSize: "12px",
              }}
              labelStyle={{ color: p.label, fontWeight: 600 }}
            />
            <Bar
              dataKey="value"
              name={valueLabel}
              fill="var(--brand-1)"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
