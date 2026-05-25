import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="container-page py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">About us</h1>
      <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
        Embedded LMS is a learning platform focused on systems programming and embedded readiness. We combine
        structured content, hands-on assignments, quizzes, and dashboards so learners and teams can see real
        progress—not just completion ticks.
      </p>
      <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
        Administrators manage languages, levels, and learners in one place; students work in a dedicated portal
        with support ticketing when something blocks their path.
      </p>
      <div className="mt-8">
        <Link
          href="/register"
          className="inline-flex h-11 items-center rounded-full bg-[var(--brand-1)] px-5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-95"
        >
          Get started
        </Link>
      </div>
    </main>
  );
}
