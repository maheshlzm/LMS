"use client";

import { useState } from "react";
import { Play } from "lucide-react";

import { CodeMonacoEditor } from "@/components/code/CodeMonacoEditor";
import { CodeStdinField } from "@/components/code/CodeStdinField";
import { CodeTerminalOutput } from "@/components/code/CodeTerminalOutput";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { PLAYGROUND_LANGS } from "@/lib/jdoodle";

const DEFAULTS: Record<keyof typeof PLAYGROUND_LANGS, string> = {
  c: `#include <stdio.h>

int main(void) {
    printf("Hello from C\\n");
    return 0;
}
`,
  cpp: `#include <iostream>

int main() {
    std::cout << "Hello from C++" << std::endl;
    return 0;
}
`,
  python: `print("Hello from Python")
`,
  "embedded-c": `/* Embedded C sandbox uses the same C compiler */
#include <stdio.h>

int main(void) {
    printf("Hello from Embedded C\\n");
    return 0;
}
`,
};

const TABS: { key: keyof typeof PLAYGROUND_LANGS; label: string; file: string }[] = [
  { key: "c", label: "C", file: "main.c" },
  { key: "cpp", label: "C++", file: "main.cpp" },
  { key: "python", label: "Python", file: "main.py" },
  { key: "embedded-c", label: "Embedded C", file: "main.c" },
];

export function PlaygroundClient() {
  const [tab, setTab] = useState<keyof typeof PLAYGROUND_LANGS>("c");
  const [codeByTab, setCodeByTab] = useState(() => ({ ...DEFAULTS }));
  const [stdin, setStdin] = useState("");
  const [out, setOut] = useState("");
  const [outError, setOutError] = useState(false);
  const [busy, setBusy] = useState(false);

  const code = codeByTab[tab];
  const monacoLang = PLAYGROUND_LANGS[tab].monacoLanguage;
  const activeFile = TABS.find((t) => t.key === tab)?.file ?? "main.c";

  const setCode = (v: string) => {
    setCodeByTab((prev) => ({ ...prev, [tab]: v }));
  };

  async function run() {
    setBusy(true);
    setOut("");
    setOutError(false);
    try {
      const res = await fetch("/api/jdoodle/execute", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          script: code,
          stdin,
          playgroundLang: tab,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        display?: string;
        error?: string;
      } | null;
      if (!res.ok) {
        setOut(json?.error ?? "Run failed.");
        setOutError(true);
        return;
      }
      setOut(json?.display ?? "(no output)");
      setOutError(false);
    } catch {
      setOut("Network error.");
      setOutError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        Runs on our servers—your API keys stay off the browser.
      </p>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold transition",
              tab === t.key
                ? "bg-[var(--brand-1)] text-white shadow-[0_10px_28px_rgba(0,86,210,0.35)] ring-2 ring-[var(--brand-1)]/25"
                : "border border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-white/[0.06]",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_min(100%,22rem)] xl:items-start">
        <CodeMonacoEditor
          value={code}
          onChange={setCode}
          language={monacoLang}
          height={440}
          title="Sandbox"
          fileLabel={activeFile}
          className="xl:sticky xl:top-4"
        />

        <div className="flex flex-col gap-4">
          <CodeStdinField value={stdin} onChange={setStdin} />
          <Button
            type="button"
            disabled={busy}
            onClick={run}
            size="lg"
            className="w-full shadow-[0_14px_36px_rgba(0,86,210,0.3)]"
            leftIcon={<Play className="h-4 w-4 opacity-95" aria-hidden />}
          >
            {busy ? "Running…" : "Run code"}
          </Button>
          <CodeTerminalOutput
            value={out}
            variant={outError ? "error" : "default"}
            emptyText="Run your code to see stdout, stderr, and compile messages here."
          />
        </div>
      </div>
    </div>
  );
}
