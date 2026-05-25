import { CfPanel } from "@/components/portal/CfPanel";
import { AdminTicketsTable } from "@/components/portal/AdminTicketsTable";
import { PortalShell } from "@/components/portal/PortalShell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminTicketsPage() {
  const tickets = await prisma.supportTicket.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      subject: true,
      body: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      student: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  const rows = tickets.map((t) => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }));

  return (
    <PortalShell
      kind="admin"
      title="Support ticketing"
      subtitle="Learner-submitted issues and requests. Update status as you work each ticket."
      breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Support tickets" }]}
      workspaceLabel="Help desk"
    >
      <CfPanel title="All tickets">
        <AdminTicketsTable tickets={rows} />
      </CfPanel>
    </PortalShell>
  );
}
