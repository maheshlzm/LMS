"use client";

import type { BarDatum } from "./LmsBarChart";
import { LmsBarChart } from "./LmsBarChart";
import type { PieDatum } from "./LmsPieChart";
import { LmsPieChart } from "./LmsPieChart";
import { CfPanel } from "@/components/portal/CfPanel";

export function StudentOverviewCharts({
  lessonsByTrack,
  quizScoreBands,
}: {
  lessonsByTrack: BarDatum[];
  quizScoreBands: PieDatum[];
}) {
  return (
    <CfPanel title="Interactive overview" className="mt-6">
      <p className="mb-6 text-xs text-slate-500 dark:text-slate-400">
        Hover segments and bars for details. Charts use your personal progress only.
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <LmsBarChart
          title="Lessons completed by track"
          data={lessonsByTrack}
          valueLabel="Lessons done"
          height={300}
        />
        <LmsPieChart
          title="Quiz score distribution"
          data={quizScoreBands}
          emptyHint="No quiz attempts yet. Complete lessons, then take a quiz to populate this chart."
          height={300}
        />
      </div>
    </CfPanel>
  );
}
