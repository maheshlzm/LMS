import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { PlaygroundClient } from "@/components/playground/PlaygroundClient";
import { CfPanel } from "@/components/portal/CfPanel";
import { PortalShell } from "@/components/portal/PortalShell";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PlaygroundPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?next=/dashboard/playground");

  return (
    <PortalShell
      kind="candidate"
      title="Playground"
      subtitle="Experiment with C, C++, Python, and Embedded C in a secure in-browser sandbox."
      breadcrumbs={[
        { label: "Learner", href: "/dashboard" },
        { label: "Playground" },
      ]}
      workspaceLabel="Sandbox"
    >
      <CfPanel title="Compiler playground">
        <PlaygroundClient />
      </CfPanel>
    </PortalShell>
  );
}
