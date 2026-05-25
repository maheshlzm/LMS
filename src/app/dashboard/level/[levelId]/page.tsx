import Link from "next/link";
import { notFound } from "next/navigation";

import { LevelPlayer } from "@/components/dashboard/LevelPlayer";
import { PortalShell } from "@/components/portal/PortalShell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LevelPage({
  params,
}: {
  params: Promise<{ levelId: string }>;
}) {
  const { levelId } = await params;

  const level = await prisma.level.findUnique({
    where: { id: levelId },
    include: { language: true },
  });

  if (!level) return notFound();

  return (
    <PortalShell
      kind="candidate"
      title={`${level.language.name} · Level ${level.levelNumber}`}
      subtitle="Complete in order: lessons → quiz (60%+) → two coding labs."
      breadcrumbs={[
        { label: "Learner", href: "/dashboard" },
        { label: level.language.name, href: `/dashboard/${level.languageId}` },
        { label: `Level ${level.levelNumber}` },
      ]}
      workspaceLabel={`Track: ${level.language.name}`}
    >
      <LevelPlayer levelId={levelId} />
    </PortalShell>
  );
}
