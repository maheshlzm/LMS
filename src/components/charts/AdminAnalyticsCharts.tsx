"use client";

import type { BarDatum } from "./LmsBarChart";
import { LmsBarChart } from "./LmsBarChart";
import type { PieDatum } from "./LmsPieChart";
import { LmsPieChart } from "./LmsPieChart";
import { CfPanel } from "@/components/portal/CfPanel";

export function AdminAnalyticsCharts({
  completionsByTrack,
  usersByRole,
}: {
  completionsByTrack: BarDatum[];
  usersByRole: PieDatum[];
}) {
  return (
    <CfPanel title="Interactive analytics" className="mt-6">
      <p className="mb-6 text-xs text-slate-500 dark:text-slate-400">
        Cross-learner lesson completions by catalog track and account roles in the system.
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <LmsBarChart
          title="Lesson completions by language (all learners)"
          data={completionsByTrack}
          valueLabel="Completions"
          height={300}
        />
        <LmsPieChart
          title="Accounts by role"
          data={usersByRole}
          emptyHint="No user accounts yet."
          height={300}
        />
      </div>
    </CfPanel>
  );
}
