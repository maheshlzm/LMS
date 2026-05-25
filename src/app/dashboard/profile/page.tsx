import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { CfPanel } from "@/components/portal/CfPanel";
import { PortalShell } from "@/components/portal/PortalShell";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?next=/dashboard/profile");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, role: true, createdAt: true },
  });

  if (!user) redirect("/login");

  return (
    <PortalShell
      kind="candidate"
      title="Profile & account"
      subtitle="Your learner identity on this LMS (backed by PostgreSQL)."
      breadcrumbs={[
        { label: "Learner", href: "/dashboard" },
        { label: "Profile" },
      ]}
      workspaceLabel="Account"
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <CfPanel title="Account details">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Full name
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{user.name}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Email
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{user.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Role
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                {user.role === "STUDENT" ? "Student" : user.role}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Member since
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                {user.createdAt.toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </dd>
            </div>
          </dl>
        </CfPanel>

        <CfPanel title="Security">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Password changes are not available in-app yet. An administrator can reset access if
            you are locked out.
          </p>
        </CfPanel>
      </div>
    </PortalShell>
  );
}
