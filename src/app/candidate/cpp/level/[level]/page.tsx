import { notFound } from "next/navigation";

import { LevelWorkspace } from "@/components/candidate/LevelWorkspace";

export default function LevelPage({
  params,
}: {
  params: { level: string };
}) {
  const level = Number(params.level);
  if (!Number.isFinite(level) || level < 1 || level > 10) return notFound();

  return <LevelWorkspace track="cpp" level={level} />;
}

