import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Card } from "@/components/ui/Card";

const LEVELS = Array.from({ length: 10 }).map((_, i) => {
  const n = i + 1;
  return {
    level: n,
    title: `Level ${n}`,
    subtitle:
      n === 1
        ? "Syntax + I/O + basics"
        : n === 2
          ? "Pointers + memory"
          : n === 3
            ? "Functions + references"
            : n === 4
              ? "OOP fundamentals"
              : n === 5
                ? "STL essentials"
                : n === 6
                  ? "Templates + RAII"
                  : n === 7
                    ? "Concurrency basics"
                    : n === 8
                      ? "Embedded patterns"
                      : n === 9
                        ? "Debugging + tooling"
                        : "Capstone mini-project",
    locked: n > 3,
  };
});

export default function CppTrackPage() {
  return (
    <PortalShell
      kind="candidate"
      title="C++ Track"
      subtitle="10 levels • quizzes + assignments + integrated compiler"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
        <Link href="/candidate" className="hover:text-slate-900">
          Dashboard
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <span className="text-slate-900">C++</span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((l) => (
          <Link
            key={l.level}
            href={l.locked ? "#" : `/candidate/cpp/level/${l.level}`}
            aria-disabled={l.locked}
            className={l.locked ? "pointer-events-none opacity-60" : ""}
          >
            <Card className="group p-5 transition hover:-translate-y-0.5 hover:shadow-[0_18px_55px_rgba(2,6,23,0.10)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-extrabold text-slate-500">
                    {l.title}
                  </div>
                  <div className="mt-2 text-lg font-extrabold tracking-tight text-slate-900">
                    {l.subtitle}
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-900/5 px-3 py-2 text-xs font-extrabold text-slate-700 ring-1 ring-slate-200">
                  {l.locked ? "Locked" : "Open"}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {["Quiz", "Assign", "Compiler"].map((x) => (
                  <div
                    key={x}
                    className="rounded-xl bg-slate-900/5 px-3 py-2 text-xs font-extrabold text-slate-700 ring-1 ring-slate-200"
                  >
                    {x}
                  </div>
                ))}
              </div>

              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                <div className="h-full w-[22%] rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all group-hover:w-[35%]" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </PortalShell>
  );
}

