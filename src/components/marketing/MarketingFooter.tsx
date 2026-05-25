import Link from "next/link";

import { BrandLogoMark } from "@/components/brand/BrandLogo";

const legal = [
  { label: "Terms and Conditions", href: "/legal/terms" },
  { label: "Disclaimer", href: "/legal/disclaimer" },
  { label: "Cookie Policy", href: "/legal/cookies" },
  { label: "Privacy Policy", href: "/legal/privacy" },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50 dark:border-white/10 dark:bg-slate-950">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div>
          <BrandLogoMark placement="footer" />
          <div className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300/80">
            World-class learning experiences for systems programming.
          </div>
        </div>
        <div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">Courses</div>
          <ul className="mt-3 space-y-2 text-sm font-semibold text-slate-600 dark:text-slate-300/80">
            {["C", "C++", "Python", "Embedded C"].map((it) => (
              <li key={it}>
                <Link href="/training" className="hover:text-slate-900 dark:hover:text-white">
                  {it}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">Community</div>
          <ul className="mt-3 space-y-2 text-sm font-semibold text-slate-600 dark:text-slate-300/80">
            <li>
              <Link href="/resources" className="hover:text-slate-900 dark:hover:text-white">
                Learners &amp; resources
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-slate-900 dark:hover:text-white">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-slate-900 dark:hover:text-white">
                About us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">Legal</div>
          <ul className="mt-3 space-y-2 text-sm font-semibold text-slate-600 dark:text-slate-300/80">
            {legal.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className="hover:text-slate-900 dark:hover:text-white">
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
