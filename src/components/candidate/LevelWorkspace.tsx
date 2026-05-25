"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Play, Terminal } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

type Tab = "quizzes" | "assignments" | "compiler";

const cppStarter = `#include <bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);

  cout << "Hello from Level!" << "\\n";
  return 0;
}
`;

function cppLevelTitle(level: number) {
  switch (level) {
    case 1:
      return "Syntax + I/O";
    case 2:
      return "Pointers + Memory";
    case 3:
      return "Functions + References";
    case 4:
      return "OOP Fundamentals";
    case 5:
      return "STL Essentials";
    case 6:
      return "Templates + RAII";
    case 7:
      return "Concurrency Basics";
    case 8:
      return "Embedded Patterns";
    case 9:
      return "Debugging + Tooling";
    case 10:
      return "Capstone";
    default:
      return `Level ${level}`;
  }
}

export function LevelWorkspace({
  track,
  level,
}: {
  track: "cpp";
  level: number;
}) {
  const [tab, setTab] = useState<Tab>("quizzes");
  const [code, setCode] = useState(cppStarter);
  const [stdin, setStdin] = useState("");
  const [busy, setBusy] = useState(false);
  const [stdout, setStdout] = useState<string>("");
  const [stderr, setStderr] = useState<string>("");
  const [status, setStatus] = useState<string>("");

  const title = useMemo(() => cppLevelTitle(level), [level]);

  async function run() {
    setBusy(true);
    setStdout("");
    setStderr("");
    setStatus("Running…");
    try {
      const res = await fetch("/api/judge0/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          track,
          language: "cpp",
          code,
          stdin,
        }),
      });
      const json = (await res.json().catch(() => null)) as
        | {
            ok?: boolean;
            status?: string;
            stdout?: string;
            stderr?: string;
            compile_output?: string;
            message?: string;
            error?: string;
          }
        | null;
      if (!res.ok) throw new Error(json?.error || "Run failed");
      setStatus(json?.status || "Done");
      setStdout(json?.stdout || "");
      setStderr(
        [json?.stderr, json?.compile_output].filter(Boolean).join("\n") || "",
      );
    } catch (e) {
      setStatus("Failed");
      setStderr(e instanceof Error ? e.message : "Run failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PortalShell
      kind="candidate"
      title={`C++ • Level ${level}`}
      subtitle={title}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
        <Link href="/candidate" className="hover:text-slate-900">
          Dashboard
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link href="/candidate/cpp" className="hover:text-slate-900">
          C++
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <span className="text-slate-900">{`Level ${level}`}</span>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["quizzes", "Quizzes"],
            ["assignments", "Assignments"],
            ["compiler", "Compiler"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={cn(
              "h-10 rounded-full border px-4 text-sm font-extrabold transition",
              tab === k
                ? "border-blue-200 bg-blue-50 text-[var(--brand-1)]"
                : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "quizzes" ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            { t: "Quiz 1", d: "Core concepts check (10 questions)" },
            { t: "Quiz 2", d: "Speed round (timed)" },
            { t: "Quiz 3", d: "Edge cases & pitfalls" },
            { t: "Quiz 4", d: "Mixed review" },
          ].map((q) => (
            <Card key={q.t} className="p-6">
              <div className="text-sm font-extrabold text-slate-900">{q.t}</div>
              <div className="mt-2 text-sm leading-6 text-slate-600">{q.d}</div>
              <div className="mt-5">
                <button className="h-11 rounded-full bg-slate-900 px-5 text-sm font-extrabold text-white transition hover:bg-slate-800">
                  Start
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {tab === "assignments" ? (
        <div className="mt-5 grid gap-4">
          {[
            {
              t: "Assignment A",
              d: "Implement a clean utility with tests (scaffolded).",
            },
            {
              t: "Assignment B",
              d: "Solve a constrained systems-style problem.",
            },
          ].map((a) => (
            <Card key={a.t} className="p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {a.t}
                  </div>
                  <div className="mt-2 text-sm leading-6 text-slate-600">
                    {a.d}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-900/5 px-4 py-2 text-xs font-extrabold text-slate-700 ring-1 ring-slate-200">
                    Not started
                  </span>
                  <button className="h-11 rounded-full bg-slate-900 px-5 text-sm font-extrabold text-white transition hover:bg-slate-800">
                    Open
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {tab === "compiler" ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Terminal className="h-4 w-4 text-slate-600" />
                C++ Compiler (Judge0)
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={run}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand-1)] px-4 text-sm font-extrabold text-white transition hover:brightness-95 disabled:opacity-60"
              >
                <Play className="h-4 w-4" />
                {busy ? "Running…" : "Run"}
              </button>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="mt-4 h-[360px] w-full resize-none rounded-2xl border border-slate-200 bg-slate-950 px-4 py-3 font-mono text-[13px] leading-6 text-slate-100 shadow-inner focus:outline-none focus:ring-4 focus:ring-blue-200/30"
              spellCheck={false}
            />
          </Card>

          <div className="grid gap-4">
            <Card className="p-5">
              <div className="text-xs font-extrabold text-slate-500">STDIN</div>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                className="mt-3 h-28 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 font-mono text-[13px] leading-6 text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-200/60"
                spellCheck={false}
              />
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="text-xs font-extrabold text-slate-500">
                  OUTPUT
                </div>
                <div className="text-xs font-extrabold text-slate-600">
                  {status}
                </div>
              </div>
              <pre className="mt-3 max-h-56 overflow-auto rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[12px] leading-5 text-slate-900">
                {stdout || " "}
              </pre>
              {stderr ? (
                <pre className="mt-3 max-h-40 overflow-auto rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] leading-5 text-rose-800">
                  {stderr}
                </pre>
              ) : null}
            </Card>
          </div>
        </div>
      ) : null}
    </PortalShell>
  );
}

