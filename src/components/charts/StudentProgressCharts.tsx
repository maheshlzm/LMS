"use client";

import type { BarDatum } from "./LmsBarChart";
import { LmsBarChart } from "./LmsBarChart";
import type { PieDatum } from "./LmsPieChart";
import { LmsPieChart } from "./LmsPieChart";
import { CfPanel } from "@/components/portal/CfPanel";

export function StudentProgressCharts({
  quizAttemptsByTrack,
  assignmentOutcomes,
}: {
  quizAttemptsByTrack: BarDatum[];
  assignmentOutcomes: PieDatum[];
}) {
  const submitTotal = assignmentOutcomes.reduce((s, d) => s + d.value, 0);

  return (
    <CfPanel title="Interactive charts" className="mt-6">
      <p className="mb-6 text-xs text-slate-500 dark:text-slate-400">
        Explore where you attempt quizzes and how assignments resolved.
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <LmsBarChart
          title="Quiz attempts by track"
          data={quizAttemptsByTrack}
          valueLabel="Attempts"
          height={300}
        />
        <LmsPieChart
          title="Your assignment outcomes"
          data={assignmentOutcomes}
          emptyHint={submitTotal === 0 ? "No assignment submissions yet." : undefined}
          height={300}
        />
      </div>
    </CfPanel>
  );
}
