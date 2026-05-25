import type { ReactNode } from "react";

/** Locks learner shell to the viewport so only the main pane scrolls, not the document. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
  );
}
