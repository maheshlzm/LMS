"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";

const KEY = "lms_cookie_consent_v1";

export function CookieBanner({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const has = window.localStorage.getItem(KEY);
    if (!has) setOpen(true);
  }, []);

  function dismiss(value: string) {
    window.localStorage.setItem(KEY, value);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 z-[100] w-[min(26rem,calc(100vw-2rem))] max-w-[420px]",
        className,
      )}
      role="dialog"
      aria-label="Cookie consent"
      aria-describedby="cookie-banner-desc"
    >
      <div className="relative rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] dark:border-white/10 dark:bg-[#0f1419]">
        <button
          type="button"
          className="absolute right-3 top-3 rounded-md p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
          onClick={() => dismiss("closed")}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>

        <h2 className="pr-8 text-base font-extrabold text-white">
          Welcome to Elearning!
        </h2>
        <p id="cookie-banner-desc" className="mt-3 text-sm leading-relaxed text-white/85">
          We use cookies to enable sign-in, remember your preferences, and improve the product. We are committed
          to transparency: your privacy matters. Read our{" "}
          <a href="/legal/cookies" className="font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white">
            Cookie Policy
          </a>{" "}
          for details.
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <button
            type="button"
            className="h-11 flex-1 rounded-xl border border-white/30 bg-transparent text-sm font-extrabold text-white transition hover:bg-white/10"
            onClick={() => dismiss("decline")}
          >
            Decline
          </button>
          <button
            type="button"
            className="h-11 flex-1 rounded-xl bg-white text-sm font-extrabold text-slate-900 transition hover:bg-white/90"
            onClick={() => dismiss("accept")}
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
