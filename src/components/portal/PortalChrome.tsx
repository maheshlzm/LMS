"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { LearnerSidebar } from "@/components/portal/LearnerSidebar";
import {
  PortalHeaderBar,
  type BreadcrumbItem,
} from "@/components/portal/PortalHeaderBar";
import { PortalSidebar, type PortalNavItem } from "@/components/portal/PortalSidebar";
import { useMediaQuery } from "@/lib/use-media-query";

const RAIL_KEY = "lms_portal_sidebar_rail_v1";

export function PortalChrome({
  kind,
  title,
  subtitle,
  workspaceLabel,
  breadcrumbs,
  adminNav,
  children,
}: {
  kind: "candidate" | "admin";
  title: string;
  subtitle?: string;
  workspaceLabel?: string;
  breadcrumbs?: BreadcrumbItem[];
  adminNav: PortalNavItem[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const mqLg = useMediaQuery("(min-width: 1024px)");
  const [railOpen, setRailOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const v = window.localStorage.getItem(RAIL_KEY);
    if (v === "0") setRailOpen(false);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleNav = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setRailOpen((r) => {
        const next = !r;
        window.localStorage.setItem(RAIL_KEY, next ? "1" : "0");
        return next;
      });
    } else {
      setMobileOpen((m) => !m);
    }
  }, []);

  const sidebarVisible = mqLg ? railOpen : mobileOpen;

  return (
    <div className="relative flex h-dvh max-h-dvh min-h-0 w-full flex-1 overflow-hidden bg-[#f5f5f7] dark:bg-slate-950">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-[35] bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      {kind === "candidate" ? (
        <LearnerSidebar
          desktopExpanded={mqLg ? railOpen : true}
          mobileDrawerOpen={mobileOpen}
        />
      ) : (
        <PortalSidebar
          kind="admin"
          nav={adminNav}
          navSectionLabel="Manage"
          desktopExpanded={mqLg ? railOpen : true}
          mobileDrawerOpen={mobileOpen}
        />
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <PortalHeaderBar
          kind={kind}
          title={title}
          breadcrumbs={breadcrumbs}
          workspaceLabel={workspaceLabel}
          sidebarVisible={sidebarVisible}
          onToggleSidebar={toggleNav}
        />

        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            {subtitle ? (
              <p className="mb-5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {subtitle}
              </p>
            ) : null}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
