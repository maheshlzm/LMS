import Link from "next/link";
import * as React from "react";

import { cn } from "@/lib/cn";

type CommonProps = {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/30 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<NonNullable<CommonProps["variant"]>, string> = {
  primary:
    "text-white bg-gradient-to-r from-blue-600 via-sky-500 to-violet-600 shadow-[0_18px_50px_rgba(59,130,246,0.35)] hover:brightness-[1.05] active:brightness-95",
  secondary:
    "bg-white/12 text-white ring-1 ring-white/18 hover:bg-white/16 active:bg-white/10",
  ghost:
    "bg-transparent text-white/90 hover:bg-white/10 active:bg-white/8",
  outline:
    "bg-white text-slate-900 ring-1 ring-[var(--border)] hover:bg-slate-50 active:bg-slate-100",
};

const sizes: Record<NonNullable<CommonProps["size"]>, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & CommonProps;

export function Button({
  variant = "primary",
  size = "md",
  className,
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}

type ButtonLinkProps = CommonProps & {
  href: string;
  target?: string;
  rel?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  leftIcon,
  rightIcon,
  children,
  target,
  rel,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      target={target}
      rel={rel}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  );
}

