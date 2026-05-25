import Link from "next/link";

export default function ResourcesPage() {
  return (
    <main className="container-page py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Resources</h1>
      <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
        Collections, guides, and entry points into the platform. For hands-on tracks, start with{" "}
        <Link href="/training" className="font-extrabold text-[var(--brand-1)] hover:underline">
          Training
        </Link>{" "}
        or open the{" "}
        <Link href="/dashboard" className="font-extrabold text-[var(--brand-1)] hover:underline">
          learner dashboard
        </Link>{" "}
        after you sign in.
      </p>
      <ul className="mt-8 space-y-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
        <li>
          <Link href="/training" className="text-[var(--brand-1)] hover:underline">
            Core tracks overview
          </Link>
          {" — "}C, C++, Python, Embedded C
        </li>
        <li>
          <Link href="/contact" className="text-[var(--brand-1)] hover:underline">
            Contact the team
          </Link>
          {" — "}partnerships, pilots, and support
        </li>
        <li>
          <Link href="/legal/privacy" className="text-[var(--brand-1)] hover:underline">
            Privacy &amp; policies
          </Link>
        </li>
      </ul>
    </main>
  );
}
