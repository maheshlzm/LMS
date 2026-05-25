"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LogOut, Pin, PinOff, Search } from "lucide-react";

import { BrandLogoLink } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";

export type PortalNavItem = { label: string; href: string; icon: React.ReactNode };

const PIN_KEY = "lms_sidebar_pinned_v1";

function normalize(path: string) {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

export function PortalSidebar({
  kind,
  nav,
  navSectionLabel,
  desktopExpanded = true,
  mobileDrawerOpen = false,
}: {
  kind: "candidate" | "admin";
  nav: PortalNavItem[];
  navSectionLabel: string;
  desktopExpanded?: boolean;
  mobileDrawerOpen?: boolean;
}) {
  const pathname = normalize(usePathname() || "/");
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [findQ, setFindQ] = useState("");

  useEffect(() => {
    const v = window.localStorage.getItem(PIN_KEY);
    setPinned(v === "1");
  }, []);

  const expanded = pinned || hovered;

  const activeHref = useMemo(() => {
    const exact = nav.find((n) => normalize(n.href) === pathname)?.href;
    if (exact) return exact;
    const pref = nav
      .filter((n) => {
        const base = normalize(n.href);
        if (pathname === base) return true;
        if (!pathname.startsWith(`${base}/`)) return false;
        if (kind === "candidate" && base === "/dashboard" && pathname === "/dashboard/profile") {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.href.length - a.href.length)[0];
    return pref?.href ?? null;
  }, [nav, pathname, kind]);

  const findTrim = findQ.trim().toLowerCase();
  const filteredNav = useMemo(() => {
    if (!findTrim) return nav;
    return nav.filter((item) => {
      const label = item.label.toLowerCase();
      const href = normalize(item.href).toLowerCase();
      return label.includes(findTrim) || href.includes(findTrim);
    });
  }, [nav, findTrim]);

  return (
    <aside
      id="portal-sidebar"
      className={cn(
        "relative z-40 flex h-full min-h-0 shrink-0 flex-col border-r border-slate-200/90 bg-[#ececef] dark:border-white/10 dark:bg-[#0d1117]",
        "max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:h-dvh max-lg:w-[min(100vw,280px)] max-lg:max-w-[280px] max-lg:shadow-2xl max-lg:transition-[transform] max-lg:duration-200 max-lg:ease-out",
        mobileDrawerOpen
          ? "max-lg:translate-x-0"
          : "max-lg:pointer-events-none max-lg:-translate-x-full",
        "lg:relative lg:z-20 lg:max-w-none lg:translate-x-0 lg:shadow-none lg:pointer-events-auto",
        "transition-[width] duration-200 ease-out",
        !desktopExpanded
          ? "lg:w-0 lg:min-w-0 lg:overflow-hidden lg:border-transparent lg:opacity-0 lg:pointer-events-none"
          : expanded
            ? "lg:w-[260px] lg:opacity-100"
            : "lg:w-[72px] lg:opacity-100",
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex h-14 shrink-0 items-center border-b border-slate-200/80 bg-white px-3 dark:border-white/10 dark:bg-slate-950">
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <BrandLogoLink variant="icon" />
          <button
            type="button"
            onClick={() => {
              const next = !pinned;
              setPinned(next);
              window.localStorage.setItem(PIN_KEY, next ? "1" : "0");
            }}
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-200/80 text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5",
            )}
            aria-label={pinned ? "Unpin sidebar" : "Pin sidebar"}
          >
            {pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {expanded ? (
        <div className="shrink-0 border-b border-slate-200/80 bg-white px-2 py-2 dark:border-white/10 dark:bg-slate-950">
          <label className="flex items-center gap-2 rounded-md border border-slate-200/90 bg-slate-50 px-2.5 py-1.5 dark:border-white/10 dark:bg-white/5">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
            <input
              type="search"
              value={findQ}
              onChange={(e) => setFindQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setFindQ("");
              }}
              placeholder="Quick find…"
              className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              aria-label="Filter navigation"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        </div>
      ) : null}

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-3">
        <div
          className={cn(
            "px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 transition-opacity dark:text-slate-500",
            expanded ? "opacity-100" : "opacity-0",
          )}
        >
          {navSectionLabel}
        </div>
        {findTrim && filteredNav.length === 0 ? (
          <div className="px-2 py-3 text-[11px] text-slate-500 dark:text-slate-400">No matches. Try another term.</div>
        ) : null}
        {filteredNav.map((item) => {
          const isActive = activeHref === item.href;
          return (
            <div key={item.href} className="relative">
              <div
                className={cn(
                  "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                  isActive ? "opacity-100" : "opacity-0",
                )}
              />
              <Link
                href={item.href}
                className={cn(
                  "group/nav relative flex items-center rounded-md px-2.5 py-2.5 text-[13px] font-medium transition",
                  "text-slate-700 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
                  isActive &&
                    "bg-white text-[var(--brand-1)] shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                  expanded ? "justify-start gap-3" : "justify-center",
                )}
              >
                <span
                  className={cn(
                    "text-slate-500 dark:text-slate-400",
                    isActive && "text-[var(--brand-1)] dark:text-white",
                  )}
                >
                  {item.icon}
                </span>
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-all duration-200",
                    expanded ? "max-w-[180px] opacity-100" : "max-w-0 opacity-0",
                  )}
                >
                  {item.label}
                </span>
                {!expanded ? (
                  <div className="pointer-events-none absolute left-[76px] top-1/2 z-50 -translate-y-1/2 opacity-0 transition group-hover/nav:opacity-100">
                    <div className="rounded-md bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg dark:bg-slate-700">
                      {item.label}
                    </div>
                  </div>
                ) : null}
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/80 bg-white/50 px-2 py-2 dark:border-white/10 dark:bg-slate-950/60">
        <Link
          href="/api/auth/signout?callbackUrl=/"
          className={cn(
            "group/logout relative flex items-center rounded-md px-2 py-1.5 text-[11px] font-bold text-white transition hover:bg-red-700",
            "bg-red-600 shadow-sm dark:hover:bg-red-600",
            expanded ? "justify-start gap-2" : "justify-center py-2",
          )}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0 text-white" />
          <span
            className={cn(
              "overflow-hidden whitespace-nowrap transition-all duration-200",
              expanded ? "max-w-[180px] opacity-100" : "max-w-0 opacity-0",
            )}
          >
            Sign out
          </span>
          {!expanded ? (
            <div className="pointer-events-none absolute left-[76px] top-1/2 z-50 -translate-y-1/2 opacity-0 transition group-hover/logout:opacity-100">
              <div className="rounded-md bg-red-700 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg">
                Sign out
              </div>
            </div>
          ) : null}
        </Link>
      </div>
    </aside>
  );
}
