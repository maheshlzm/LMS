import Image from "next/image";
import Link from "next/link";

import { CfPanel } from "@/components/portal/CfPanel";
import { PortalShell } from "@/components/portal/PortalShell";
import { resolveLanguageBlurb, resolveLanguageCover } from "@/lib/language-visuals";
import { prisma } from "@/lib/prisma";

import { DeleteCourseButton } from "./DeleteCourseButton";

export const dynamic = "force-dynamic";

export default async function AdminCourses() {
  const languages = await prisma.language.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          levels: true,
        },
      },
    },
  });

  return (
    <PortalShell
      kind="admin"
      title="Catalog"
      subtitle="Languages and levels in Neon. Sample content: at least two levels per catalog language from seed."
      breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Catalog" }]}
      workspaceLabel="Content"
    >
      <CfPanel
        title="Languages"
        action={
          <Link
            href="/admin/dashboard"
            className="text-xs font-semibold text-[var(--brand-1)] hover:underline"
          >
            Content studio →
          </Link>
        }
      >
        {languages.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No languages in the database yet. Run{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-white/10">
              npx prisma db seed
            </code>{" "}
            or create via the studio.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {languages.map((lang) => {
              const src = resolveLanguageCover(lang.name, lang.coverImageUrl);
              const blurb = resolveLanguageBlurb(lang.name, lang.shortDescription);
              return (
                <div
                  key={lang.id}
                  className="overflow-hidden rounded-xl border border-slate-200/90 bg-slate-50/30 dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="relative aspect-[16/10]">
                    <Image
                      src={src}
                      alt={`${lang.name} track`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-white drop-shadow">{lang.name}</h3>
                        <p className="text-xs font-medium text-white/85">
                          {lang._count.levels} {lang._count.levels === 1 ? "level" : "levels"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-md bg-emerald-500/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                          Live
                        </span>
                        <DeleteCourseButton
                          languageId={lang.id}
                          languageName={lang.name}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{blurb}</p>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Student URL:{" "}
                      <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-white/10">
                        /dashboard/{lang.id}
                      </code>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CfPanel>
    </PortalShell>
  );
}
