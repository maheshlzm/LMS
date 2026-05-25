import { PortalShell } from "@/components/portal/PortalShell";

import { AdminDashboardManager } from "./AdminDashboardManager";

export default function AdminDashboardPage() {
  return (
    <PortalShell
      kind="admin"
      title="Content studio"
      subtitle="Create languages, levels, lessons, quizzes, and assignments against PostgreSQL."
      breadcrumbs={[
        { label: "Admin", href: "/admin" },
        { label: "Content studio" },
      ]}
      workspaceLabel="Editor"
    >
      <AdminDashboardManager />
    </PortalShell>
  );
}
