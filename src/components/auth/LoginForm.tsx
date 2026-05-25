"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

import {
  authFieldClass,
  authFieldPasswordClass,
  authPrimaryBtnClass,
} from "@/components/auth/auth-form-classes";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

const fieldIconWrap =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [legalConsent, setLegalConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextPath = useMemo(() => {
    if (!next) return null;
    if (!next.startsWith("/")) return null;
    return next;
  }, [next]);

  async function onSubmit() {
    if (!legalConsent) {
      setError("Please accept the Terms and Conditions and Privacy Policy to continue.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        throw new Error("Invalid email or password.");
      }

      const sessionRes = await fetch("/api/auth/session");
      const data = (await sessionRes.json()) as {
        user?: { role?: string };
      };

      const role = data?.user?.role;
      const dest =
        nextPath ||
        (role === "ADMIN" ? "/admin/dashboard" : "/dashboard");

      router.replace(dest);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 space-y-3.5">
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
            placeholder="Enter your password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authFieldPasswordClass}
          />
          <button
            type="button"
            className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden />
            )}
          </button>
        </div>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-orange-500 accent-orange-500 focus:ring-sky-500/30 dark:border-slate-600 dark:bg-slate-800"
          />
          Remember me
        </label>
        <Link
          href="/contact"
          className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
        >
          Forgot password?
        </Link>
      </div>

      <label className="flex cursor-pointer gap-2.5 rounded-lg border border-slate-200 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/[0.04]">
        <input
          type="checkbox"
          checked={legalConsent}
          onChange={(e) => {
            setLegalConsent(e.target.checked);
            setError(null);
          }}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-slate-300 text-orange-500 accent-orange-500 focus:ring-sky-500/30 dark:border-slate-600 dark:bg-slate-800"
        />
        <span className="text-left text-xs font-medium leading-snug text-slate-600 dark:text-slate-300">
          I agree to the{" "}
          <Link
            href="/legal/terms"
            className="font-semibold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/legal/privacy"
            className="font-semibold text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        disabled={busy || !legalConsent}
        onClick={onSubmit}
        className={authPrimaryBtnClass}
      >
        {busy ? "Signing in…" : "Login"}
      </button>
    </div>
  );
}
