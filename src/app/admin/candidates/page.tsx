import Link from "next/link";

import { CfPanel } from "@/components/portal/CfPanel";
import { PortalShell } from "@/components/portal/PortalShell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCandidates() {
  const [students, progressByUser, lessonTotal] = await Promise.all([
    prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            quizAttempts: true,
            assignmentSubmissions: true,
          },
        },
      },
    }),
    prisma.userProgress.groupBy({
      by: ["userId"],
      where: { completed: true },
      _count: { _all: true },
    }),
    prisma.lesson.count(),
  ]);

  const lessonsDone = new Map(
    progressByUser.map((p) => [p.userId, p._count._all]),
  );

  return (
    <PortalShell
      kind="admin"
      title="Students"
      subtitle="Directory of learner accounts with light activity signals."
      breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Students" }]}
      workspaceLabel="Directory"
    >
      <CfPanel
        title="Student directory"
        action={
          <Link
            href="/register"
            className="rounded-md bg-[var(--brand-1)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            + Add via register
          </Link>
        }
      >
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
          Lessons completed vs. catalog size. Total lessons in database:{" "}
          <span className="font-semibold text-slate-900 dark:text-white">{lessonTotal}</span>.
        </p>

        {students.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No students yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th className="pb-2 pr-4 font-semibold">Name</th>
                  <th className="pb-2 pr-4 font-semibold">Email</th>
                  <th className="pb-2 pr-4 font-semibold">Lessons done</th>
                  <th className="pb-2 pr-4 font-semibold">Quiz tries</th>
                  <th className="pb-2 font-semibold">Submits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {students.map((s) => (
                  <tr key={s.id} className="text-slate-800 dark:text-slate-200">
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">{s.name}</td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">{s.email}</td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {lessonsDone.get(s.id) ?? 0}
                      <span className="text-slate-400"> / {lessonTotal}</span>
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">{s._count.quizAttempts}</td>
                    <td className="py-2.5 tabular-nums">{s._count.assignmentSubmissions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CfPanel>
    </PortalShell>
  );
}
