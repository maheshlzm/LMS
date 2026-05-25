import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { CfPanel } from "@/components/portal/CfPanel";
import { CreateSupportTicketForm } from "@/components/portal/CreateSupportTicketForm";
import { PortalShell } from "@/components/portal/PortalShell";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function statusBadge(status: string) {
  const base =
    "inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide";
  switch (status) {
    case "OPEN":
      return `${base} bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-100`;
    case "IN_PROGRESS":
      return `${base} bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100`;
    case "RESOLVED":
      return `${base} bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100`;
    case "CLOSED":
      return `${base} bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300`;
    default:
      return `${base} bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300`;
  }
}

function statusLabel(s: string) {
  return s
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default async function StudentSupportPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?next=/dashboard/support");

  const tickets = await prisma.supportTicket.findMany({
    where: { studentId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      subject: true,
      body: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return (
    <PortalShell
      kind="candidate"
      title="Support & tickets"
      subtitle="Report issues or ask for help. Your school admin can review and update ticket status."
      breadcrumbs={[
        { label: "Learner", href: "/dashboard" },
        { label: "Support" },
      ]}
      workspaceLabel="Help desk"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <CfPanel title="Your tickets">
          {tickets.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You have not submitted any tickets yet. Use the form to describe an issue.
            </p>
          ) : (
            <ul className="space-y-4">
              {tickets.map((t) => (
                <li
                  key={t.id}
                  className="rounded-lg border border-slate-200/90 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={statusBadge(t.status)}>{statusLabel(t.status)}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Updated {t.updatedAt.toLocaleString()}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{t.subject}</h3>
                  <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {t.body}
                  </pre>
                </li>
              ))}
            </ul>
          )}
        </CfPanel>

        <CfPanel title="New ticket">
          <CreateSupportTicketForm />
        </CfPanel>
      </div>
    </PortalShell>
  );
}
