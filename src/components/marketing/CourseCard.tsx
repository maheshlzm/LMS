import Image from "next/image";
import { Star } from "lucide-react";

import { cn } from "@/lib/cn";

export function CourseCard({
  title,
  org,
  meta,
  rating,
  imageUrl,
  imageAlt,
  className,
}: {
  title: string;
  org: string;
  meta: string;
  rating?: number;
  /** Full URL for cover (e.g. Unsplash); falls back to gradient if omitted */
  imageUrl?: string;
  imageAlt?: string;
  className?: string;
}) {
  const alt = imageAlt ?? `${title} course cover`;

  return (
    <div
      className={cn(
        "group rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_55px_rgba(2,6,23,0.10)] dark:border-white/10 dark:bg-slate-950 dark:hover:shadow-[0_22px_70px_rgba(0,0,0,0.40)]",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl ring-1 ring-slate-200 dark:ring-white/10">
        {imageUrl ? (
          <>
            <Image
              src={imageUrl}
              alt={alt}
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-slate-900/5 opacity-90 dark:from-slate-950/55 dark:to-transparent"
              aria-hidden
            />
          </>
        ) : (
          <>
            <div className="h-full w-full bg-gradient-to-br from-blue-50 via-sky-50 to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,86,210,0.22),transparent_55%),radial-gradient(circle_at_80%_65%,rgba(14,165,233,0.18),transparent_60%)] dark:bg-[radial-gradient(circle_at_30%_20%,rgba(14,165,233,0.22),transparent_55%),radial-gradient(circle_at_80%_65%,rgba(124,58,237,0.22),transparent_60%),linear-gradient(135deg,rgba(2,6,23,0.65),rgba(2,6,23,0.92))]" />
          </>
        )}
      </div>
      <div className="mt-4">
        <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
          {org}
        </div>
        <div className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
          {title}
        </div>
        <div className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300/80">
          {meta}
        </div>
        {typeof rating === "number" ? (
          <div className="mt-3 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {rating.toFixed(1)}
          </div>
        ) : null}
      </div>
      <div className="mt-4">
        <button
          type="button"
          className="h-10 w-full rounded-full bg-slate-900 px-4 text-sm font-extrabold text-white transition group-hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:group-hover:bg-slate-100"
        >
          View course
        </button>
      </div>
    </div>
  );
}
