"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";

import { BrandLogoLink } from "@/components/brand/BrandLogo";
import { TrainingMenu } from "@/components/marketing/TrainingMenu";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/cn";

const exploreCols = [
  {
    title: "Programming",
    items: ["C", "C++", "Java", "Data Structures", "Embedded Systems"],
  },
  {
    title: "Explore categories",
    items: [
      "Computer Science",
      "Information Technology",
      "Software Engineering",
      "Cybersecurity",
      "Systems Programming",
    ],
  },
  {
    title: "Earn a certificate",
    items: ["Embedded C++", "Linux Drivers", "RTOS Essentials", "Java Backend"],
  },
  {
    title: "Trending skills",
    items: ["Modern C++", "CMake", "GDB", "FreeRTOS", "OOP in Java"],
  },
];

const navLink =
  "shrink-0 rounded-full px-2 py-1.5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10";

function initialsFromSession(name: string | null | undefined, email: string | null | undefined) {
  const src = (name || email || "?").trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase().slice(0, 2);
  }
  return src.slice(0, 2).toUpperCase();
}

export function CourseraNav({
  className,
}: {
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();

  const dashboardHref = session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";
  const avatarInitials = initialsFromSession(session?.user?.name, session?.user?.email);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-white/90 backdrop-blur-xl shadow-[0_6px_24px_rgba(2,6,23,0.06)] dark:bg-slate-950/80",
        className,
      )}
    >
      <div className="border-b border-slate-200/80 dark:border-white/10">
        <div className="container-page flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 lg:flex-nowrap lg:gap-4 lg:py-3">
          <BrandLogoLink className="shrink-0" priority wordmarkPlacement="nav" />

          <div className="relative order-3 w-full sm:order-none sm:w-auto">
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-haspopup="menu"
            >
              Explore
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>
            {open ? (
              <div
                role="menu"
                className="absolute left-0 right-0 z-50 mt-3 max-h-[min(70vh,520px)] overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-[0_24px_90px_rgba(2,6,23,0.22)] dark:border-white/10 dark:bg-slate-950 sm:w-[920px] sm:max-h-none"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  {exploreCols.map((col) => (
                    <div key={col.title} className="p-6">
                      <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-300/70">
                        {col.title}
                      </div>
                      <ul className="mt-4 space-y-3">
                        {col.items.map((it) => (
                          <li key={it}>
                            <Link
                              href="/resources"
                              className="text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
                              onClick={() => setOpen(false)}
                            >
                              {it}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-5">
                        <Link
                          href="/training"
                          className="text-sm font-bold text-[var(--brand-1)] hover:underline"
                          onClick={() => setOpen(false)}
                        >
                          View all
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <nav
            className="order-2 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] lg:order-none lg:justify-center lg:overflow-visible lg:px-2 [&::-webkit-scrollbar]:hidden"
            aria-label="Primary"
          >
            <Link href="/" className={navLink}>
              Home
            </Link>
            <Link href="/about" className={navLink}>
              About us
            </Link>
            <TrainingMenu />
            <Link href="/resources" className={navLink}>
              Resources
            </Link>
            <Link href="/contact" className={navLink}>
              Contact
            </Link>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {status === "authenticated" && session?.user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--brand-1)] text-[11px] font-bold text-white shadow-md ring-2 ring-slate-200/90 transition hover:brightness-95 dark:ring-white/20"
                  title={session.user.role === "ADMIN" ? "Admin home" : "Learner dashboard"}
                >
                  {avatarInitials}
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut({ callbackUrl: "/" })}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-red-500/35 bg-red-600 px-2.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-red-700"
                >
                  <LogOut className="h-3 w-3 shrink-0 opacity-95" aria-hidden />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden text-sm font-extrabold text-slate-700 hover:text-slate-900 sm:inline dark:text-slate-200 dark:hover:text-white"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center rounded-full bg-[var(--brand-1)] px-4 text-sm font-extrabold text-white shadow-sm transition hover:brightness-95 sm:px-5"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 cursor-default"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </header>
  );
}
