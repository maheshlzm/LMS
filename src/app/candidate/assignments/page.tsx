import { Card } from "@/components/ui/Card";
import { PortalShell } from "@/components/portal/PortalShell";

export default function CandidateAssignments() {
  return (
    <PortalShell
      kind="candidate"
      title="Assignments"
      subtitle="Hands-on projects that mirror real embedded work."
    >
      <div className="grid gap-5">
        {[
          {
            title: "UART Ring Buffer + Tests",
            status: "In progress",
            detail: "Implement API, add unit tests, document complexity.",
          },
          {
            title: "Finite State Machine Driver",
            status: "Not started",
            detail: "Design FSM for a sensor task with clear transitions.",
          },
          {
            title: "CMake + Cross Compile Setup",
            status: "Not started",
            detail: "Create toolchain file and reproducible build.",
          },
        ].map((a) => (
          <Card key={a.title} className="p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  {a.title}
                </div>
                <div className="mt-2 text-sm leading-6 text-slate-600">
                  {a.detail}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-900/5 px-4 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                  {a.status}
                </span>
                <button className="h-11 rounded-full bg-slate-900 px-5 text-sm font-extrabold text-white transition hover:bg-slate-800">
                  Open
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </PortalShell>
  );
}

