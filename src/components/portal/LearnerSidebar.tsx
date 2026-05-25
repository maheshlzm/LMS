"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  LayoutDashboard,
  LineChart,
  LogOut,
  Search,
  Ticket,
  User,
} from "lucide-react";

import { BrandLogoLink } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";
import { learnerCatalogMatchesLanguage, learnerNavMatchesSidebarLink } from "@/components/portal/sidebar-find";

type NavLevel = { id: string; levelNumber: number };
type NavLanguage = { id: string; name: string; levels: NavLevel[] };

const STORAGE_COURSES = "lms_learner_courses_expanded";
const STORAGE_LANG = (id: string) => `lmsi_learner_lang_${id}`;

function normalize(path: string) {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

export function LearnerSidebar({
  desktopExpanded = true,
  mobileDrawerOpen = false,
}: {
  desktopExpanded?: boolean;
  mobileDrawerOpen?: boolean;
} = {}) {
  const pathname = normalize(usePathname() || "/");
  const [catalog, setCatalog] = useState<NavLanguage[] | null>(null);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const [openLang, setOpenLang] = useState<Record<string, boolean>>({});
  const [findQ, setFindQ] = useState("");

  const q = findQ.trim();
  const qLower = q.toLowerCase();

  const filteredCatalog = useMemo(() => {
    if (!catalog?.length) return catalog;
    if (!q) return catalog;
    return catalog.filter((lang) => learnerCatalogMatchesLanguage(lang, q));
  }, [catalog, q]);

  const coursesOpenEffective = q ? true : coursesOpen;

  const langOpenEffective = useCallback(
    (langId: string) => {
      if (q) return true;
      return openLang[langId] === true;
    },
    [q, openLang],
  );

  const showCoursesInFind = useMemo(() => {
    if (!q) return true;
    if ((filteredCatalog?.length ?? 0) > 0) return true;
    return /(course|level|lang|class)/i.test(q);
  }, [q, filteredCatalog?.length]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/student/catalog-nav");
      if (!res.ok) return;
      const data = (await res.json()) as { languages?: NavLanguage[] };
      if (!cancelled && data.languages) setCatalog(data.languages);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const c = window.localStorage.getItem(STORAGE_COURSES);
    if (c === "1") setCoursesOpen(true);
  }, []);

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    catalog?.forEach((lang) => {
      const v = window.localStorage.getItem(STORAGE_LANG(lang.id));
      if (v === "1") initial[lang.id] = true;
    });
    setOpenLang((prev) => ({ ...prev, ...initial }));
  }, [catalog]);

  // Auto-expand courses + language when route matches
  useEffect(() => {
    if (!catalog?.length) return;
    if (
      pathname.startsWith("/dashboard/") &&
      pathname !== "/dashboard/progress" &&
      pathname !== "/dashboard/profile" &&
      pathname !== "/dashboard/support" &&
      pathname !== "/dashboard/playground"
    ) {
      setCoursesOpen(true);
      window.localStorage.setItem(STORAGE_COURSES, "1");
      if (pathname.startsWith("/dashboard/level/")) {
        const levelId = pathname.replace("/dashboard/level/", "");
        const lang = catalog.find((l) => l.levels.some((lv) => lv.id === levelId));
        if (lang) {
          window.localStorage.setItem(STORAGE_LANG(lang.id), "1");
          setOpenLang((o) => ({ ...o, [lang.id]: true }));
        }
        return;
      }
      const seg = pathname.replace("/dashboard/", "");
      if (seg && !seg.includes("/")) {
        const lang = catalog.find((l) => l.id === seg);
        if (lang) {
          window.localStorage.setItem(STORAGE_LANG(lang.id), "1");
          setOpenLang((o) => ({ ...o, [lang.id]: true }));
        }
      }
    }
  }, [pathname, catalog]);

  const toggleCourses = useCallback(() => {
    setCoursesOpen((o) => {
      const next = !o;
      window.localStorage.setItem(STORAGE_COURSES, next ? "1" : "0");
      return next;
    });
  }, []);

  const toggleLang = useCallback((id: string) => {
    setOpenLang((o) => {
      const next = !o[id];
      window.localStorage.setItem(STORAGE_LANG(id), next ? "1" : "0");
      return { ...o, [id]: next };
    });
  }, []);

  const dashActive = pathname === "/dashboard";
  const perfActive = pathname === "/dashboard/progress";
  const profileActive = pathname === "/dashboard/profile";
  const supportActive = pathname === "/dashboard/support";
  const playgroundActive = pathname === "/dashboard/playground";
  const inCourses =
    pathname.startsWith("/dashboard/") &&
    pathname !== "/dashboard/progress" &&
    pathname !== "/dashboard/profile" &&
    pathname !== "/dashboard/support" &&
    pathname !== "/dashboard/playground";

  const courseActive = inCourses;

  const navBtn =
    "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[13px] font-medium transition text-slate-700 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white";

  const navExpanded = desktopExpanded;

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
        "lg:transition-[width,border-color] lg:duration-200 lg:ease-out lg:border-slate-200/90 dark:lg:border-white/10",
        navExpanded ? "lg:w-[270px]" : "lg:w-[72px]",
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-slate-200/80 bg-white px-3 dark:border-white/10 dark:bg-slate-950",
          !navExpanded && "lg:justify-center lg:px-2",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-1 items-center",
            !navExpanded ? "lg:justify-center lg:flex-none" : "justify-start",
          )}
        >
          <BrandLogoLink variant="icon" />
        </div>
      </div>

      {navExpanded ? (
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
              aria-label="Filter sidebar navigation"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        </div>
      ) : null}

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-3">
        <div
          className={cn(
            "px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500",
            !navExpanded && "lg:hidden",
          )}
        >
          Learn
        </div>

        {learnerNavMatchesSidebarLink("dashboard", qLower) ? (
          <div className="relative">
            <div
              className={cn(
                "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                dashActive ? "opacity-100" : "opacity-0",
              )}
            />
            <Link
              href="/dashboard"
              title={!navExpanded ? "Dashboard" : undefined}
              className={cn(
                navBtn,
                dashActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                !navExpanded && "lg:justify-center lg:px-2",
              )}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0 opacity-80" />
              <span className={cn("flex-1 text-left", !navExpanded && "lg:sr-only")}>Dashboard</span>
            </Link>
          </div>
        ) : null}

        {learnerNavMatchesSidebarLink("playground", qLower) ? (
          <div className="relative">
            <div
              className={cn(
                "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                playgroundActive ? "opacity-100" : "opacity-0",
              )}
            />
            <Link
              href="/dashboard/playground"
              title={!navExpanded ? "Playground" : undefined}
              className={cn(
                navBtn,
                playgroundActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                !navExpanded && "lg:justify-center lg:px-2",
              )}
            >
              <Code2 className="h-4 w-4 shrink-0 opacity-80" />
              <span className={cn("flex-1 text-left", !navExpanded && "lg:sr-only")}>Playground</span>
            </Link>
          </div>
        ) : null}

        {showCoursesInFind ? (
          <div className="relative">
            <div
              className={cn(
                "pointer-events-none absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                courseActive ? "opacity-100" : "opacity-0",
              )}
            />
            {!navExpanded ? (
              <Link
                href="/dashboard"
                title="Courses"
                className={cn(
                  navBtn,
                  courseActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                  "lg:justify-center lg:px-2",
                )}
              >
                <BookOpen className="h-4 w-4 shrink-0 opacity-80" />
                <span className="sr-only">Courses</span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (!q) toggleCourses();
                  }}
                  className={cn(
                    navBtn,
                    courseActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                    q && "cursor-default opacity-95",
                  )}
                  aria-expanded={coursesOpenEffective}
                >
                  <BookOpen className="h-4 w-4 shrink-0 opacity-80" />
                  <span className="flex-1 text-left">Courses</span>
                  {coursesOpenEffective ? (
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                  )}
                </button>

                {coursesOpenEffective ? (
                  <div className="mt-0.5 space-y-0.5 border-l border-slate-300/60 pl-2 ml-3 dark:border-white/10">
                    {catalog === null ? (
                      <div className="py-2 pl-2 text-[11px] text-slate-500">Loading catalog…</div>
                    ) : catalog.length === 0 ? (
                      <div className="py-2 pl-2 text-[11px] text-slate-500">No courses yet.</div>
                    ) : filteredCatalog?.length === 0 ? (
                      <div className="py-2 pl-2 text-[11px] text-slate-500">No matches. Try another term.</div>
                    ) : (
                      filteredCatalog!.map((lang) => {
                        const langOpen = langOpenEffective(lang.id);
                        return (
                          <div key={lang.id}>
                            <button
                              type="button"
                              onClick={() => {
                                if (!q) toggleLang(lang.id);
                              }}
                              className={cn(
                                "flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-[12px] font-semibold text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10",
                                q && "cursor-default",
                              )}
                            >
                              {langOpen ? (
                                <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
                              )}
                              <span className="min-w-0 truncate">{lang.name}</span>
                            </button>
                            {langOpen ? (
                              <div className="space-y-0.5 pb-1 pl-1">
                                <Link
                                  href={`/dashboard/${lang.id}`}
                                  className={cn(
                                    "block rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-white/10",
                                    pathname === `/dashboard/${lang.id}` &&
                                      "bg-slate-200/80 text-[var(--brand-1)] dark:bg-white/10 dark:text-white",
                                  )}
                                >
                                  All levels · overview
                                </Link>
                                {lang.levels.map((lv) => {
                                  const href = `/dashboard/level/${lv.id}`;
                                  const active = pathname === href;
                                  return (
                                    <Link
                                      key={lv.id}
                                      href={href}
                                      className={cn(
                                        "block rounded-md px-2 py-1 pl-4 text-[11px] text-slate-600 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-white/10",
                                        active && "font-semibold text-[var(--brand-1)] dark:text-white",
                                      )}
                                    >
                                      Level {lv.levelNumber}
                                    </Link>
                                  );
                                })}
                              </div>
                            ) : null}
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : null}

        {learnerNavMatchesSidebarLink("performance", qLower) ? (
          <div className="relative">
            <div
              className={cn(
                "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                perfActive ? "opacity-100" : "opacity-0",
              )}
            />
            <Link
              href="/dashboard/progress"
              title={!navExpanded ? "Performance" : undefined}
              className={cn(
                navBtn,
                perfActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                !navExpanded && "lg:justify-center lg:px-2",
              )}
            >
              <LineChart className="h-4 w-4 shrink-0 opacity-80" />
              <span className={cn("flex-1 text-left", !navExpanded && "lg:sr-only")}>Performance</span>
            </Link>
          </div>
        ) : null}

        {learnerNavMatchesSidebarLink("profile", qLower) ? (
          <div className="relative">
            <div
              className={cn(
                "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                profileActive ? "opacity-100" : "opacity-0",
              )}
            />
            <Link
              href="/dashboard/profile"
              title={!navExpanded ? "Profile" : undefined}
              className={cn(
                navBtn,
                profileActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                !navExpanded && "lg:justify-center lg:px-2",
              )}
            >
              <User className="h-4 w-4 shrink-0 opacity-80" />
              <span className={cn("flex-1 text-left", !navExpanded && "lg:sr-only")}>Profile</span>
            </Link>
          </div>
        ) : null}

        {learnerNavMatchesSidebarLink("support", qLower) ? (
          <div className="relative">
            <div
              className={cn(
                "absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand-1)] transition-opacity",
                supportActive ? "opacity-100" : "opacity-0",
              )}
            />
            <Link
              href="/dashboard/support"
              title={!navExpanded ? "Support & tickets" : undefined}
              className={cn(
                navBtn,
                supportActive && "bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10",
                !navExpanded && "lg:justify-center lg:px-2",
              )}
            >
              <Ticket className="h-4 w-4 shrink-0 opacity-80" />
              <span className={cn("flex-1 text-left", !navExpanded && "lg:sr-only")}>Support & tickets</span>
            </Link>
          </div>
        ) : null}
      </nav>

      <div className="mt-auto border-t border-slate-200/80 bg-white/50 px-2 py-2 dark:border-white/10 dark:bg-slate-950/60">
        <Link
          href="/api/auth/signout?callbackUrl=/"
          title={!navExpanded ? "Sign out" : undefined}
          className={cn(
            navBtn,
            "gap-1.5 bg-red-600 text-[11px] font-bold text-white shadow-sm hover:bg-red-700 dark:hover:bg-red-600",
            navExpanded ? "justify-center px-2 py-1.5" : "lg:justify-center lg:px-2 lg:py-2",
          )}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0 text-white" />
          <span className={cn(!navExpanded && "lg:sr-only")}>Sign out</span>
        </Link>
      </div>
    </aside>
  );
}
