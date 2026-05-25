import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";

import { Sparkline } from "./Sparkline";

export function MetricCard({
  title,
  value,
  hint,
  delta,
  deltaPositive,
  icon: Icon,
  sparklineTrend,
  className,
}: {
  title: string;
  value: string;
  hint?: string;
  delta?: string;
  deltaPositive?: boolean;
  icon?: LucideIcon;
  sparklineTrend?: "up" | "down" | "flat";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-slate-200/90 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/60",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {Icon ? <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" /> : null}
            <span className="truncate">{title}</span>
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </div>
          {hint ? (
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</div>
          ) : null}
          {delta ? (
            <div
              className={cn(
                "mt-2 text-xs font-medium",
                deltaPositive === true && "text-emerald-600 dark:text-emerald-400",
                deltaPositive === false && "text-rose-600 dark:text-rose-400",
                deltaPositive === undefined && "text-slate-500 dark:text-slate-400",
              )}
            >
              {delta}
            </div>
          ) : null}
        </div>
        {sparklineTrend ? (
          <div className="w-[5.5rem] shrink-0 opacity-80">
            <Sparkline trend={sparklineTrend} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
