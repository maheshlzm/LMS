"use client";

import { useRouter } from "next/navigation";
import { Code2, Cpu, Terminal } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { TRACKS, TRACK_STORAGE_KEY, type TrackKey } from "@/lib/tracks";

const iconFor: Record<TrackKey, React.ReactNode> = {
  c: <Terminal className="h-5 w-5 text-slate-700" />,
  cpp: <Cpu className="h-5 w-5 text-slate-700" />,
  java: <Code2 className="h-5 w-5 text-slate-700" />,
};

export function TrackPicker() {
  const router = useRouter();

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {TRACKS.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => {
            window.localStorage.setItem(TRACK_STORAGE_KEY, t.key);
            router.push(t.href);
          }}
          className="text-left"
        >
          <Card className="group h-full p-5 transition hover:-translate-y-0.5 hover:shadow-[0_18px_55px_rgba(2,6,23,0.10)]">
            <div className="flex items-start justify-between gap-4">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900/5 ring-1 ring-slate-200">
                {iconFor[t.key]}
              </div>
              <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-[var(--brand-1)] ring-1 ring-blue-100">
                Select
              </div>
            </div>
            <div className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">
              {t.name}
            </div>
            <div className="mt-2 text-sm font-semibold leading-6 text-slate-600">
              {t.description}
            </div>
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
              <div className="h-full w-[40%] rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all group-hover:w-[55%]" />
            </div>
          </Card>
        </button>
      ))}
    </div>
  );
}

