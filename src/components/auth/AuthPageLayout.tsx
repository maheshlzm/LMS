"use client";

import Link from "next/link";
import { Fragment } from "react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";

const footerLinks = [
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Terms of Service", href: "/legal/terms" },
  { label: "Cookie Policy", href: "/legal/cookies" },
  { label: "Disclaimer", href: "/legal/disclaimer" },
] as const;

export function AuthPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-flow-root relative min-h-dvh bg-[#dfeef9] dark:bg-[#0a1522]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden dark:opacity-90"
      >
        <div className="absolute -left-[25%] -top-[35%] h-[min(85vw,520px)] w-[min(85vw,520px)] rounded-full bg-sky-300/40 blur-[100px] dark:bg-sky-500/15" />
        <div className="absolute -right-[20%] top-[8%] h-[min(70vw,440px)] w-[min(70vw,440px)] rounded-full bg-[#93c5fd]/45 blur-[85px] dark:bg-indigo-600/12" />
        <div className="absolute bottom-[-25%] left-[5%] right-[5%] h-[min(60vw,380px)] rounded-[45%] bg-cyan-200/35 blur-[95px] dark:bg-cyan-800/15" />
        <div className="absolute left-[15%] top-[40%] h-[40vmin] w-[50vmin] rounded-full bg-white/25 blur-[60px] dark:bg-white/5" />
      </div>

      <div className="absolute right-4 top-4 z-20 sm:right-7 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col">
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>

        <footer className="relative z-10 px-4 pb-5 pt-1">
          <nav
            className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-medium text-sky-950/55 dark:text-sky-100/45 sm:text-xs"
            aria-label="Legal"
          >
            {footerLinks.map((item, i) => (
              <Fragment key={item.href}>
                {i > 0 ? (
                  <span className="text-sky-950/25 dark:text-white/20" aria-hidden>
                    |
                  </span>
                ) : null}
                <Link href={item.href} className="hover:text-sky-700 hover:underline dark:hover:text-sky-200">
                  {item.label}
                </Link>
              </Fragment>
            ))}
          </nav>
        </footer>
      </div>
    </div>
  );
}
