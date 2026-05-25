"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/cn";

export type AdminTicketRow = {
  id: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  student: { id: string; name: string; email: string };
};

const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

function statusLabel(s: string) {
  return s
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function AdminTicketsTable({ tickets }: { tickets: AdminTicketRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (tickets.length === 0) {
    return <p className="text-sm text-slate-600 dark:text-slate-400">No support tickets yet.</p>;
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}
      <div className="space-y-4">
        {tickets.map((t) => (
          <article
            key={t.id}
            className="rounded-lg border border-slate-200/90 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t.subject}</h3>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {t.student.name}{" "}
                  <span className="text-slate-400 dark:text-slate-500">({t.student.email})</span>
                </p>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Opened {new Date(t.createdAt).toLocaleString()} · Updated{" "}
                  {new Date(t.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <label className="sr-only" htmlFor={`status-${t.id}`}>
                  Status for {t.subject}
                </label>
                <select
                  id={`status-${t.id}`}
                  value={t.status}
                  disabled={busyId === t.id}
                  onChange={async (e) => {
                    const status = e.target.value;
                    setError(null);
                    setBusyId(t.id);
                    try {
                      const res = await fetch(`/api/admin/tickets/${t.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status }),
                      });
                      const data = (await res.json().catch(() => ({}))) as { error?: string };
                      if (!res.ok) {
                        setError(data.error ?? "Update failed.");
                        e.target.value = t.status;
                        return;
                      }
                      router.refresh();
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className={cn(
                    "rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 dark:border-white/10 dark:bg-slate-950 dark:text-slate-200",
                    busyId === t.id && "opacity-60",
                  )}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap rounded-md border border-slate-200/80 bg-white p-3 font-sans text-[13px] leading-relaxed text-slate-700 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300">
              {t.body}
            </pre>
          </article>
        ))}
      </div>
    </div>
  );
}
