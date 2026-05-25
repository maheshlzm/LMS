import { PortalShell } from "@/components/portal/PortalShell";
import { TrackPicker } from "@/components/candidate/TrackPicker";
import { Card } from "@/components/ui/Card";

export default function CandidateDashboard() {
  return (
    <PortalShell
      kind="candidate"
      title="Dashboard"
      subtitle="Welcome back — pick a track and continue your journey."
    >
      <Card className="relative overflow-hidden p-6 dark:ring-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(0,86,210,0.12),transparent_55%),radial-gradient(circle_at_90%_80%,rgba(14,165,233,0.10),transparent_60%)] dark:bg-[radial-gradient(circle_at_20%_15%,rgba(14,165,233,0.20),transparent_55%),radial-gradient(circle_at_90%_80%,rgba(124,58,237,0.16),transparent_60%)]" />
        <div className="relative grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-300/70">
              Today’s focus
            </div>
            <div className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Continue C++ • Level 2
            </div>
            <div className="mt-3 max-w-xl text-sm font-semibold leading-6 text-slate-600 dark:text-slate-300/80">
              Pointers + memory — quizzes, assignment, and compiler practice.
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <a
                href="/candidate/cpp/level/2"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--brand-1)] px-5 text-sm font-extrabold text-white transition hover:brightness-95"
              >
                Continue
              </a>
              <a
                href="/candidate/cpp"
                className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-900 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900"
              >
                View levels
              </a>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { k: "Streak", v: "1 day" },
              { k: "Completed", v: "2" },
              { k: "Avg score", v: "78%" },
            ].map((x) => (
              <div
                key={x.k}
                className="rounded-2xl bg-white/70 p-4 ring-1 ring-slate-200 backdrop-blur dark:bg-white/5 dark:ring-white/10"
              >
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                  {x.k}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {x.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="mt-6">
        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
          Choose your programming language
        </div>
        <div className="mt-4">
          <TrackPicker />
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="p-6">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            Performance overview
          </div>
          <div className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300/80">
            Technical and behavioral progress snapshots (demo UI).
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { k: "Technical", v: "62%" },
              { k: "Speed", v: "0.9x" },
              { k: "Consistency", v: "High" },
              { k: "Focus", v: "Pointers" },
            ].map((x) => (
              <div
                key={x.k}
                className="rounded-2xl bg-slate-900/5 p-4 ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10"
              >
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                  {x.k}
                </div>
                <div className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                  {x.v}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                Next recommended
              </div>
              <div className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300/80">
                Practice loop: quiz → assignment → compile-run → review report.
              </div>
            </div>
            <a
              href="/candidate/reports"
              className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-900 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900"
            >
              Open reports
            </a>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { t: "Quiz", d: "Pointers speed round" },
              { t: "Assignment", d: "Ring buffer basics" },
              { t: "Compiler", d: "Run test cases" },
            ].map((x) => (
              <div
                key={x.t}
                className="rounded-2xl bg-slate-900/5 p-5 ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10"
              >
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                  {x.t}
                </div>
                <div className="mt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  {x.d}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}

