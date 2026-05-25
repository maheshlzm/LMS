import { Card } from "@/components/ui/Card";
import { PortalShell } from "@/components/portal/PortalShell";

export default function CandidateReports() {
  return (
    <PortalShell
      kind="candidate"
      title="Reports"
      subtitle="Clear progress snapshots you can trust."
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="text-sm font-extrabold text-slate-900">
            Performance overview
          </div>
          <div className="mt-2 text-sm leading-6 text-slate-600">
            Weekly quiz accuracy, time-to-solve, and topic heatmap will show
            here once we connect the backend.
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { k: "78%", v: "avg accuracy" },
              { k: "9m", v: "avg time" },
              { k: "6", v: "quizzes" },
            ].map((x) => (
              <div
                key={x.v}
                className="rounded-2xl bg-slate-900/5 p-4 ring-1 ring-slate-200"
              >
                <div className="text-xl font-extrabold text-slate-900">
                  {x.k}
                </div>
                <div className="text-xs font-semibold text-slate-600">{x.v}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <div className="text-sm font-extrabold text-slate-900">
            Skill highlights
          </div>
          <ul className="mt-3 space-y-3 text-sm font-semibold text-slate-700">
            <li className="flex items-center justify-between">
              RAII <span className="text-slate-500">Strong</span>
            </li>
            <li className="flex items-center justify-between">
              Pointers <span className="text-slate-500">Strong</span>
            </li>
            <li className="flex items-center justify-between">
              Templates <span className="text-slate-500">Growing</span>
            </li>
            <li className="flex items-center justify-between">
              Concurrency <span className="text-slate-500">Needs focus</span>
            </li>
          </ul>
        </Card>
      </div>
    </PortalShell>
  );
}

