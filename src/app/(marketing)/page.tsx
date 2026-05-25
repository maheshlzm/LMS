import Link from "next/link";

import { CompanyMarquee } from "@/components/marketing/CompanyMarquee";
import { CourseCard } from "@/components/marketing/CourseCard";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { marketingCourseCovers } from "@/lib/marketing-course-images";

export default function Home() {
  return (
    <main>
      <section className="container-page pb-8 pt-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-blue-50 via-sky-50 to-violet-50 p-6 ring-1 ring-slate-200 sm:p-8 dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(2,6,23,0.35),rgba(2,6,23,0.92))]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(0,86,210,0.20),transparent_55%),radial-gradient(circle_at_85%_55%,rgba(14,165,233,0.16),transparent_60%)] dark:bg-[radial-gradient(circle_at_25%_20%,rgba(14,165,233,0.18),transparent_55%),radial-gradient(circle_at_85%_55%,rgba(124,58,237,0.22),transparent_60%)]" />
            <div className="relative">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300/70">
                C • C++ • Java
              </div>
              <h1 className="mt-3 text-balance text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                Build real skills in systems programming
              </h1>
              <p className="mt-4 max-w-xl text-base font-semibold leading-7 text-slate-600 dark:text-slate-300/80">
                Quizzes, assignments, dashboards, and progress reports—built for C, C++, and Java learners who
                want industry-ready depth.
              </p>
              <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center rounded-full bg-[var(--brand-1)] px-5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-95"
                >
                  Get started
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-900 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900"
                >
                  Explore the portal
                </Link>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] bg-[#fff7ed] p-6 ring-1 ring-slate-200 sm:p-8 dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(2,6,23,0.20),rgba(2,6,23,0.90))]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(251,146,60,0.25),transparent_60%)] dark:bg-[radial-gradient(circle_at_70%_35%,rgba(251,146,60,0.18),transparent_60%),radial-gradient(circle_at_25%_80%,rgba(0,86,210,0.14),transparent_62%)]" />
            <div className="relative">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-300/70">
                Start, switch, or advance your career
              </div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Embedded-ready learning paths
              </h2>
              <p className="mt-4 max-w-xl text-sm font-semibold leading-6 text-slate-600 dark:text-slate-300/80">
                Learn with structured modules, hands-on assignments, and reviewable reports—perfect for
                interview prep and real-world embedded work.
              </p>
              <div className="mt-6">
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center rounded-full bg-[var(--brand-1)] px-5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-95"
                >
                  Get started
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {["Launch a new career", "Try LMS for Business", "Earn a certificate"].map((x) => (
            <div
              key={x}
              className="rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm font-extrabold text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
            >
              {x}
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-10">
        <div className="text-sm font-extrabold text-slate-900 dark:text-white">Trending courses</div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <div className="mb-3 text-sm font-extrabold text-slate-800 dark:text-slate-200">Most popular</div>
            <div className="grid gap-4">
              <CourseCard
                org="Embedded LMS"
                title="C Programming: Pointers & Memory"
                meta="Course • 4.7"
                rating={4.7}
                imageUrl={marketingCourseCovers["c-pointers-memory"]}
                imageAlt="Code on a monitor — C programming"
              />
              <CourseCard
                org="Embedded LMS"
                title="C++ Foundations: RAII & Templates"
                meta="Course • 4.8"
                rating={4.8}
                imageUrl={marketingCourseCovers["cpp-raii-templates"]}
                imageAlt="Developer laptop with C++ code"
              />
            </div>
          </div>
          <div>
            <div className="mb-3 text-sm font-extrabold text-slate-800 dark:text-slate-200">
              Weekly spotlight
            </div>
            <div className="grid gap-4">
              <CourseCard
                org="Embedded LMS"
                title="Modern C++ for Embedded Systems"
                meta="Specialization • 4.8"
                rating={4.8}
                imageUrl={marketingCourseCovers["cpp-embedded-modern"]}
                imageAlt="Electronics and embedded hardware"
              />
              <CourseCard
                org="Embedded LMS"
                title="RTOS Essentials with FreeRTOS"
                meta="Course • 4.6"
                rating={4.6}
                imageUrl={marketingCourseCovers["rtos-freertos"]}
                imageAlt="Engineer working on embedded systems"
              />
            </div>
          </div>
          <div>
            <div className="mb-3 text-sm font-extrabold text-slate-800 dark:text-slate-200">
              In-demand skills
            </div>
            <div className="grid gap-4">
              <CourseCard
                org="Embedded LMS"
                title="Java Fundamentals for Problem Solving"
                meta="Course • 4.6"
                rating={4.6}
                imageUrl={marketingCourseCovers["java-fundamentals"]}
                imageAlt="Laptop on desk — programming workspace"
              />
              <CourseCard
                org="Embedded LMS"
                title="Debugging with GDB + Core Dumps"
                meta="Guided project • 4.7"
                rating={4.7}
                imageUrl={marketingCourseCovers["gdb-debugging"]}
                imageAlt="Server room cables — deep systems debugging"
              />
            </div>
          </div>
        </div>
      </section>

      <CompanyMarquee />

      <section className="container-page pb-12">
        <div className="text-sm font-extrabold text-slate-900 dark:text-white">Explore categories</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            "C Programming",
            "C++",
            "Java",
            "Embedded Systems",
            "Data Structures",
            "Operating Systems",
            "Debugging",
            "Build Systems",
            "RTOS",
          ].map((c) => (
            <button
              key={c}
              type="button"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white dark:bg-slate-950">
        <div className="container-page py-12">
          <div className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Frequently asked questions
          </div>
          <FaqAccordion
            className="mt-5"
            items={[
              {
                q: "Can both candidate and admin log in from the same URL?",
                a: "Yes. Everyone uses /login on the same domain. After login, RBAC redirects you to the right portal based on your role.",
              },
              {
                q: "What languages do you support?",
                a: "Right now: C, C++, and Java. Each track has quizzes, assignments, dashboards, and reports.",
              },
              {
                q: "Do you have assignments and reports?",
                a: "Yes—candidate portal includes assignments + reports pages. Next step is wiring backend data to make them fully functional.",
              },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
