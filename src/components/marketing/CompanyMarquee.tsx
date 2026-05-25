"use client";

import { useState } from "react";

import { MARQUEE_COMPANIES } from "@/lib/company-logos";

function MarqueeLogo({ domain, name }: { domain: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const src = `https://logo.clearbit.com/${domain}`;

  if (failed) {
    return (
      <span className="whitespace-nowrap px-3 text-sm font-bold tracking-tight text-slate-500 dark:text-slate-400">
        {name}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={140}
      height={40}
      loading="lazy"
      decoding="async"
      className="h-9 w-auto max-h-9 max-w-[140px] object-contain opacity-85 transition hover:opacity-100 dark:opacity-80"
      onError={() => setFailed(true)}
    />
  );
}

export function CompanyMarquee() {
  const row = [...MARQUEE_COMPANIES, ...MARQUEE_COMPANIES];

  return (
    <section className="border-y border-slate-200/80 bg-white py-10 dark:border-white/10 dark:bg-slate-950">
      <div className="container-page">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          After training, aim for teams like
        </p>
        <h2 className="mt-2 text-center text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
          Place in these companies
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
          Logos are shown for inspiration only. Embedded LMS does not imply endorsement; hiring is up to
          each employer and your own preparation.
        </p>
      </div>

      <div className="marquee-mask relative mt-8 w-full overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-x-14 gap-y-6 pr-14">
          {row.map((c, i) => (
            <div
              key={`${c.domain}-${i}`}
              className="flex shrink-0 items-center justify-center"
            >
              <MarqueeLogo domain={c.domain} name={c.name} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
