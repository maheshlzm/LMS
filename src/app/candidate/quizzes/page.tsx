import { Card } from "@/components/ui/Card";
import { PortalShell } from "@/components/portal/PortalShell";

export default function CandidateQuizzes() {
  return (
    <PortalShell
      kind="candidate"
      title="Quizzes"
      subtitle="Timed checks to build speed and confidence."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {[
          { title: "C++ Basics", meta: "10 questions • 12 min" },
          { title: "Memory & Lifetimes", meta: "12 questions • 15 min" },
          { title: "Templates", meta: "8 questions • 10 min" },
          { title: "Embedded C++ Patterns", meta: "10 questions • 12 min" },
        ].map((q) => (
          <Card key={q.title} className="p-6">
            <div className="text-sm font-extrabold text-slate-900">
              {q.title}
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-600">
              {q.meta}
            </div>
            <div className="mt-5">
              <button className="h-11 rounded-full bg-slate-900 px-5 text-sm font-extrabold text-white transition hover:bg-slate-800">
                Start
              </button>
            </div>
          </Card>
        ))}
      </div>
    </PortalShell>
  );
}

