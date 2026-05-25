"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ChevronRight, LogOut, PanelLeft, PanelLeftClose, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/cn";
import { firstNameFromUser, getTimeGreeting } from "@/lib/greeting";

export type BreadcrumbItem = { label: string; href?: string };

export function PortalHeaderBar({
  kind,
  title,
  breadcrumbs,
  workspaceLabel,
  sidebarVisible = true,
  onToggleSidebar,
}: {
  kind: "candidate" | "admin";
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  workspaceLabel?: string;
  /** Whether the nav rail / mobile drawer is open (drives expand vs collapse icon). */
  sidebarVisible?: boolean;
  onToggleSidebar?: () => void;
}) {
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [greetLine, setGreetLine] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [menuOpen]);

  useEffect(() => {
    if (status === "loading") return;
    const who = firstNameFromUser(session?.user?.name, session?.user?.email);
    setGreetLine(`${getTimeGreeting()}, ${who}`);
  }, [session?.user?.name, session?.user?.email, status]);

  const profileHref = kind === "candidate" ? "/dashboard/profile" : "/admin/profile";
  const display = session?.user?.name || session?.user?.email || "Account";
  const initials = (session?.user?.name || session?.user?.email || "?")
    .split(/\s+/)
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="z-30 flex h-14 shrink-0 items-stretch border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/90">
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden px-5 lg:gap-3 lg:px-7">
        {onToggleSidebar ? (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-200/90 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            aria-expanded={sidebarVisible}
            aria-controls="portal-sidebar"
            title={sidebarVisible ? "Hide sidebar" : "Show sidebar"}
          >
            {sidebarVisible ? (
              <PanelLeftClose className="h-4 w-4" aria-hidden />
            ) : (
              <PanelLeft className="h-4 w-4" aria-hidden />
            )}
            <span className="sr-only">{sidebarVisible ? "Hide sidebar" : "Show sidebar"}</span>
          </button>
        ) : null}

        {breadcrumbs?.length ? (
          <nav
            className="hidden min-w-0 shrink truncate sm:flex sm:items-center sm:gap-1 text-[11px] text-slate-500 dark:text-slate-400"
            aria-label="Breadcrumb"
          >
            {breadcrumbs.map((b, i) => (
              <span key={`${b.label}-${i}`} className="flex min-w-0 items-center gap-1">
                {i > 0 ? <ChevronRight className="h-3 w-3 shrink-0 opacity-45" aria-hidden /> : null}
                {b.href ? (
                  <Link href={b.href} className="truncate font-medium hover:text-[var(--brand-1)]">
                    {b.label}
                  </Link>
                ) : (
                  <span className="truncate font-medium text-slate-600 dark:text-slate-300">{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        {greetLine ? (
          <span
            className="hidden min-w-0 shrink truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 xl:inline"
            suppressHydrationWarning
            title={greetLine}
          >
            · {greetLine}
          </span>
        ) : null}

        <span className="hidden h-4 w-px shrink-0 bg-slate-200 dark:bg-white/15 lg:block" aria-hidden />

        <h1 className="min-w-0 truncate text-sm font-semibold leading-none text-slate-900 dark:text-white">
          {title}
        </h1>

        {workspaceLabel ? (
          <span
            className={cn(
              "shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold",
              "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
            )}
          >
            {workspaceLabel}
          </span>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1.5 border-l border-transparent px-3 dark:border-white/5 sm:gap-2 sm:px-4">
        <Link
          href="/"
          className="hidden items-center rounded-md border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:inline-flex dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-white/10"
        >
          Back to home
        </Link>
        <ThemeToggle />
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:hover:bg-slate-800"
            aria-expanded={menuOpen}
            aria-haspopup="true"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--brand-1)] text-[11px] font-bold text-white">
              {status === "loading" ? "…" : initials}
            </span>
            <span className="hidden max-w-[120px] truncate text-left text-xs font-medium text-slate-700 dark:text-slate-200 md:block">
              {status === "loading" ? "…" : display}
            </span>
          </button>

          {menuOpen ? (
            <div className="absolute right-0 mt-1.5 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-xl dark:border-white/10 dark:bg-slate-900">
              <div className="border-b border-slate-100 px-3 py-2.5 dark:border-white/10">
                <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">{display}</div>
                {session?.user?.email ? (
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {session.user.email}
                  </div>
                ) : null}
                {greetLine ? (
                  <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">{greetLine}</div>
                ) : null}
                <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {kind === "candidate" ? "Student" : "Administrator"}
                </div>
              </div>
              <Link
                href={profileHref}
                className="flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5"
                onClick={() => setMenuOpen(false)}
              >
                <User className="h-3.5 w-3.5 opacity-70" /> Profile &amp; account
              </Link>
              <div className="px-2 pb-2 pt-1">
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-1.5 rounded-md bg-red-600 px-2 py-1.5 text-[11px] font-bold text-white shadow-sm hover:bg-red-700"
                  onClick={() => void signOut({ callbackUrl: "/" })}
                >
                  <LogOut className="h-3 w-3 shrink-0" aria-hidden /> Sign out
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
