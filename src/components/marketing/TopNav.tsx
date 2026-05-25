import Link from "next/link";
import { Globe2, MessageSquareText } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const navItems = [
  { label: "What we do", href: "/#what-we-do" },
  { label: "Industries", href: "/#industries" },
  { label: "Ecosystem", href: "/#ecosystem" },
  { label: "Who we are", href: "/#who-we-are" },
  { label: "Resources", href: "/#resources" },
  { label: "Careers", href: "/#careers" },
];

export function TopNav({ className }: { className?: string }) {
  return (
    <header className={cn("w-full", className)}>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/14 ring-1 ring-white/18">
            <div className="h-4 w-4 rounded-md bg-gradient-to-br from-sky-300 via-white to-violet-200 opacity-90" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight text-white">
              Embedded LMS
            </div>
            <div className="text-xs text-white/70">C++ & Embedded Systems</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-white/85 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-white/80 ring-1 ring-white/18 transition hover:bg-white/14 hover:text-white sm:flex"
            aria-label="Language"
          >
            <Globe2 className="h-4 w-4" />
            EN
          </button>
          <ButtonLink
            href="/auth/login"
            variant="secondary"
            size="sm"
            className="hidden sm:inline-flex"
          >
            Login
          </ButtonLink>
          <ButtonLink href="/auth/register" variant="primary" size="sm">
            Create account
          </ButtonLink>
          <button
            type="button"
            className="ml-1 grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-white/85 ring-1 ring-white/18 transition hover:bg-white/14 hover:text-white"
            aria-label="Chat"
          >
            <MessageSquareText className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

