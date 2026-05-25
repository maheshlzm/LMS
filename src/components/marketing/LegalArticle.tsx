import type { ReactNode } from "react";

export function LegalArticle({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="container-page max-w-3xl py-12">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">Last updated: {updated}</p>
      <div className="mt-8 space-y-4 text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-300">
        {children}
      </div>
    </main>
  );
}
