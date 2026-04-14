"use client";

import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonTone = "primary" | "secondary" | "ghost";

const toneClasses: Record<ButtonTone, string> = {
  primary:
    "border-primary bg-primary text-white shadow-sm hover:border-primary-hover hover:bg-primary-hover",
  secondary:
    "border-line bg-surface text-text shadow-sm hover:border-line-strong hover:bg-slate-50",
  ghost:
    "border-transparent bg-transparent text-text-secondary hover:bg-slate-100 hover:text-text",
};

export function Button({
  className,
  tone = "secondary",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: ButtonTone;
}) {
  return (
    <button
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-60",
        toneClasses[tone],
        className,
      )}
      type={type}
      {...props}
    />
  );
}
