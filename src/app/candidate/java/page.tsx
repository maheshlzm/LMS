import { PortalShell } from "@/components/portal/PortalShell";
import { Card } from "@/components/ui/Card";

export default function JavaTrackPage() {
  return (
    <PortalShell
      kind="candidate"
      title="Java Track"
      subtitle="Coming next (UI scaffolding)."
    >
      <Card className="p-6">
        <div className="text-sm font-extrabold text-slate-900">Java Track</div>
        <div className="mt-2 text-sm leading-6 text-slate-600">
          We’ll mirror the same 10-level structure (quiz + assignment + compiler)
          for Java.
        </div>
      </Card>
    </PortalShell>
  );
}

