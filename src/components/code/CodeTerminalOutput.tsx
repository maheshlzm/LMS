"use client";

import { Terminal } from "lucide-react";

import { cn } from "@/lib/cn";

export function CodeTerminalOutput({
  title = "Output",
  emptyText = "Run your code to see output here.",
  value,
  variant = "default",
  className,
}: {
  title?: string;
  emptyText?: string;
  value: string;
  variant?: "default" | "error";
  className?: string;
}) {
  const body = value.trim();
  const isEmpty = !body;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]",
        "border-slate-200/80 bg-[#0a0c10] dark:border-white/[0.12]",
        variant === "error" && "ring-1 ring-rose-500/25",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/[0.06] bg-gradient-to-r from-black/50 to-black/30 px-3 py-2">
        <Terminal
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            variant === "error" ? "text-rose-400" : "text-emerald-400",
          )}
          aria-hidden
        />
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          {title}
        </span>
      </div>
      <pre
        className={cn(
          "max-h-72 min-h-[4.5rem] overflow-auto whitespace-pre-wrap p-4 font-mono text-[13px] leading-relaxed",
          isEmpty ? "text-slate-600" : "text-slate-200",
          variant === "error" && !isEmpty && "text-rose-200",
        )}
      >
        {isEmpty ? emptyText : value}
      </pre>
    </div>
  );
}
