import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-[var(--focus-ring)] placeholder:text-text-muted",
        props.className,
      )}
      {...props}
    />
  );
}
