import type { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-[var(--focus-ring)]",
        props.className,
      )}
      {...props}
    />
  );
}
