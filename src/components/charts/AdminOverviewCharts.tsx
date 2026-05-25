"use client";

import type { BarDatum } from "./LmsBarChart";
import { LmsBarChart } from "./LmsBarChart";
import type { PieDatum } from "./LmsPieChart";
import { LmsPieChart } from "./LmsPieChart";
import { CfPanel } from "@/components/portal/CfPanel";

export function AdminOverviewCharts({
  catalogLessonsByTrack,
  submissionOutcomes,
}: {
  catalogLessonsByTrack: BarDatum[];
  submissionOutcomes: PieDatum[];
}) {
  return (
    <CfPanel title="Interactive overview" className="mt-6">
      <p className="mb-6 text-xs text-slate-500 dark:text-slate-400">
        Hover to inspect values. Bar chart reflects catalog size; pie chart reflects all learner
        submissions.
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <LmsBarChart
          title="Catalog lessons per language"
          data={catalogLessonsByTrack}
          valueLabel="Lessons"
          height={300}
        />
        <LmsPieChart
          title="Assignment submissions"
          data={submissionOutcomes}
          emptyHint="No assignment submissions recorded yet."
          height={300}
        />
      </div>
    </CfPanel>
  );
}
