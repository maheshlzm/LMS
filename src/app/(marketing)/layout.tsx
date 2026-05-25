import type { ReactNode } from "react";

import { BackToTop } from "@/components/marketing/BackToTop";
import { CourseraNav } from "@/components/marketing/CourseraNav";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <CourseraNav />
      {children}
      <MarketingFooter />
      <BackToTop />
    </div>
  );
}
