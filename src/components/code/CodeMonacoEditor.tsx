"use client";

import Editor, { type BeforeMount, type Monaco } from "@monaco-editor/react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/cn";
import { lmsMonacoEditorDefaults, registerLmsMonacoThemes } from "@/components/code/code-editor-themes";

const defineThemesOnce = (() => {
  let done = false;
  return (monaco: Monaco) => {
    if (done) return;
    registerLmsMonacoThemes(monaco);
    done = true;
  };
})();

export function CodeMonacoEditor({
  value,
  onChange,
  language,
  height = 360,
  readOnly = false,
  title,
  fileLabel,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  language: string;
  height?: number;
  readOnly?: boolean;
  /** e.g. assignment title — shown in chrome */
  title?: string;
  /** e.g. main.c — monospace tab label */
  fileLabel?: string;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "lms-dark" : "lms-light";

  const beforeMount: BeforeMount = (monaco) => {
    defineThemesOnce(monaco);
  };

  const showChrome = Boolean(title || fileLabel);

  return (
    <div
      className={cn(
        "group/editor overflow-hidden rounded-xl border border-slate-200/90 shadow-[0_18px_50px_rgba(15,23,42,0.08)] dark:border-white/[0.10] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      {showChrome ? (
        <div className="flex items-center gap-3 border-b border-slate-200/80 bg-gradient-to-b from-slate-50 to-slate-100/90 px-3 py-2 dark:border-white/[0.08] dark:from-slate-900/95 dark:to-slate-950/90">
          <div className="flex gap-1.5 pl-0.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56] shadow-inner" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e] shadow-inner" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f] shadow-inner" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-0.5 sm:flex-row sm:justify-center">
            {title ? (
              <span className="max-w-full truncate text-center text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-400">
                {title}
              </span>
            ) : null}
            {fileLabel ? (
              <span className="rounded-md bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:text-slate-200 dark:ring-white/10">
                {fileLabel}
              </span>
            ) : null}
          </div>
          <div className="hidden w-14 shrink-0 sm:block" aria-hidden />
        </div>
      ) : null}
      <div className="bg-[#f4f6fb] dark:bg-[#0d1118]">
        <Editor
          height={height}
          language={language}
          value={value}
          theme={theme}
          beforeMount={beforeMount}
          onChange={(v) => onChange(v ?? "")}
          options={{
            ...lmsMonacoEditorDefaults,
            readOnly,
            fontFamily: "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          }}
        />
      </div>
      {readOnly ? (
        <div className="border-t border-slate-200/80 bg-slate-50 px-3 py-1.5 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-500">
          Read only
        </div>
      ) : null}
    </div>
  );
}
