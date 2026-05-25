import { BookOpen, LayoutDashboard, Layers, LineChart, Ticket, Users } from "lucide-react";
import type React from "react";

import { PortalChrome } from "@/components/portal/PortalChrome";
import type { BreadcrumbItem } from "@/components/portal/PortalHeaderBar";
import type { PortalNavItem } from "@/components/portal/PortalSidebar";

export type { BreadcrumbItem };

const adminNav: PortalNavItem[] = [
  {
    label: "Account home",
    href: "/admin",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: "Content studio",
    href: "/admin/dashboard",
    icon: <Layers className="h-4 w-4" />,
  },
  {
    label: "Students",
    href: "/admin/candidates",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Catalog",
    href: "/admin/courses",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: <LineChart className="h-4 w-4" />,
  },
  {
    label: "Support tickets",
    href: "/admin/tickets",
    icon: <Ticket className="h-4 w-4" />,
  },
];

export function PortalShell({
  kind,
  title,
  subtitle,
  breadcrumbs,
  workspaceLabel,
  children,
}: {
  kind: "candidate" | "admin";
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  workspaceLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <PortalChrome
      kind={kind}
      title={title}
      subtitle={subtitle}
      workspaceLabel={workspaceLabel}
      breadcrumbs={breadcrumbs}
      adminNav={adminNav}
    >
      {children}
    </PortalChrome>
  );
}
