"use client";

import { CornerDownLeft } from "lucide-react";

import { cn } from "@/lib/cn";

export function CodeStdinField({
  value,
  onChange,
  disabled,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm dark:border-white/10 dark:bg-slate-950/80",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2 dark:border-white/5">
        <CornerDownLeft className="h-3.5 w-3.5 text-slate-400" aria-hidden />
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          stdin
        </span>
        <span className="ml-auto text-[10px] text-slate-400">optional</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        spellCheck={false}
        placeholder="Input for your program (leave empty if not needed)…"
        className="min-h-[4.25rem] w-full resize-y bg-transparent px-3 py-2.5 font-mono text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:opacity-50 dark:text-slate-100 dark:placeholder:text-slate-600"
      />
    </div>
  );
}
