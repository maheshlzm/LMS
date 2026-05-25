"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Mail, User } from "lucide-react";

import {
  authFieldClass,
  authPrimaryBtnClass,
} from "@/components/auth/auth-form-classes";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

const fieldIconWrap =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(j?.error || "Registration failed");
      }
      router.replace("/login");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 space-y-3.5">
      <label className="block">
        <span className={labelClass}>Full name</span>
        <div className="relative">
          <User className={cn(fieldIconWrap)} aria-hidden />
          <Input
            placeholder="Your name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={authFieldClass}
          />
        </div>
      </label>

      <label className="block">
        <span className={labelClass}>Email</span>
        <div className="relative">
          <Mail className={cn(fieldIconWrap)} aria-hidden />
          <Input
            placeholder="you@company.com"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authFieldClass}
          />
        </div>
      </label>

      <label className="block">
        <span className={labelClass}>Password</span>
        <div className="relative">
          <Lock className={cn(fieldIconWrap)} aria-hidden />
          <Input
            placeholder="Create a strong password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authFieldClass}
          />
        </div>
      </label>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <button type="button" disabled={busy} onClick={onSubmit} className={authPrimaryBtnClass}>
        {busy ? "Creating…" : "Create account"}
      </button>
    </div>
  );
}
