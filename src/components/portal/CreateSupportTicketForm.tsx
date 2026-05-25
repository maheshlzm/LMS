"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreateSupportTicketForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        const fd = new FormData(e.currentTarget);
        const subject = String(fd.get("subject") ?? "").trim();
        const body = String(fd.get("body") ?? "").trim();
        if (!subject || !body) {
          setError("Subject and description are required.");
          return;
        }
        setPending(true);
        try {
          const res = await fetch("/api/student/tickets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subject, body }),
          });
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          if (!res.ok) {
            setError(data.error ?? "Could not create ticket.");
            return;
          }
          e.currentTarget.reset();
          router.refresh();
        } finally {
          setPending(false);
        }
      }}
    >
      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}
      <div>
        <label htmlFor="ticket-subject" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Subject
        </label>
        <input
          id="ticket-subject"
          name="subject"
          maxLength={200}
          required
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-[var(--brand-1)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-1)] dark:border-white/10 dark:bg-slate-950 dark:text-white"
          placeholder="Short summary of the issue"
        />
      </div>
      <div>
        <label htmlFor="ticket-body" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          What happened?
        </label>
        <textarea
          id="ticket-body"
          name="body"
          required
          rows={6}
          maxLength={12000}
          className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-[var(--brand-1)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-1)] dark:border-white/10 dark:bg-slate-950 dark:text-white"
          placeholder="Steps to reproduce, what you expected, and anything else that helps."
        />
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Up to 12,000 characters.</p>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[var(--brand-1)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit ticket"}
      </button>
    </form>
  );
}
