"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

export function FaqAccordion({
  items,
  className,
}: {
  items: { q: string; a: string }[];
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div
      className={cn(
        "divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-slate-950",
        className,
      )}
    >
      {items.map((it, idx) => {
        const isOpen = open === idx;
        return (
          <div key={it.q} className="px-6 py-5">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 text-left"
              onClick={() => setOpen((v) => (v === idx ? null : idx))}
            >
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                {it.q}
              </span>
              <ChevronDown
                className={cn(
                  "h-5 w-5 text-slate-500 transition dark:text-slate-300/70",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen ? (
              <div className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300/80">
                {it.a}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

