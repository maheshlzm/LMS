import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="container-page py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Contact us</h1>
      <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
        For product questions, school or team pilots, or partnership inquiries, reach out through the channel
        your organization has configured. Learners who are already signed in can also open tickets from{" "}
        <strong className="text-slate-800 dark:text-slate-200">Support &amp; tickets</strong> in the learner
        sidebar.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/register"
          className="inline-flex h-11 items-center rounded-full bg-[var(--brand-1)] px-5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-95"
        >
          Get started
        </Link>
        <Link
          href="/login"
          className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-900 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}
