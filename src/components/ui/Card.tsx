import * as React from "react";

import { cn } from "@/lib/cn";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-[var(--card)] ring-1 ring-[var(--border)] backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}

