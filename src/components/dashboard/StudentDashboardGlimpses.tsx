import Link from "next/link";
import { ArrowRight, LineChart, User } from "lucide-react";

import { CfPanel } from "@/components/portal/CfPanel";

export function StudentDashboardGlimpses({
  courseRows,
  completedLessons,
  quizAttempts,
  levelsTouched,
  profileName,
  profileEmail,
}: {
  courseRows: Array<{ id: string; name: string; done: number; total: number }>;
  completedLessons: number;
  quizAttempts: number;
  levelsTouched: number;
  profileName: string;
  profileEmail: string;
}) {
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-3">
      <CfPanel title="Courses · glimpse">
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Lesson progress by track. Open the full catalog below or use the sidebar.
        </p>
        <ul className="space-y-3">
          {courseRows.slice(0, 4).map((row) => {
            const pct = row.total > 0 ? Math.min(100, Math.round((row.done / row.total) * 100)) : 0;
            return (
              <li key={row.id}>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span className="min-w-0 truncate">{row.name}</span>
                  <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
                    {row.done}/{row.total}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[var(--brand-1)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <Link
          href="/dashboard#learning-tracks"
          className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-1)] hover:underline"
        >
          Browse all tracks <ArrowRight className="h-3 w-3" />
        </Link>
      </CfPanel>

      <CfPanel title="Performance · glimpse">
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Snapshot of your activity. Full charts and history live on Performance.
        </p>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-slate-50 py-3 dark:bg-white/5">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Lessons</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {completedLessons}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 py-3 dark:bg-white/5">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Quizzes</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {quizAttempts}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 py-3 dark:bg-white/5">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Levels</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {levelsTouched}
            </dd>
          </div>
        </dl>
        <Link
          href="/dashboard/progress"
          className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[var(--brand-1)] hover:underline"
        >
          <LineChart className="h-3.5 w-3.5" />
          Open performance
        </Link>
      </CfPanel>

      <CfPanel title="Profile · glimpse">
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Signed-in learner account.</p>
        <div className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--brand-1)] text-xs font-bold text-white">
            <User className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{profileName}</div>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">{profileEmail}</div>
          </div>
        </div>
        <Link
          href="/dashboard/profile"
          className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-1)] hover:underline"
        >
          Account settings <ArrowRight className="h-3 w-3" />
        </Link>
      </CfPanel>
    </div>
  );
}
