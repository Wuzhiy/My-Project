import type { StatusTone } from "@/lib/types";
import { cn } from "@/lib/utils";

const toneClasses: Record<StatusTone, string> = {
  draft: "border-line bg-subtle text-text-secondary",
  pending: "border-blue-200 bg-primary-soft text-primary-hover",
  processing: "border-cyan-200 bg-info-soft text-info",
  success: "border-green-200 bg-success-soft text-green-700",
  warning: "border-amber-200 bg-warning-soft text-amber-700",
  danger: "border-red-200 bg-danger-soft text-red-700",
  closed: "border-slate-200 bg-slate-100 text-slate-600",
};

export function Tag({
  tone,
  children,
}: {
  tone: StatusTone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-6 items-center rounded-full border px-2.5 text-xs font-semibold",
        toneClasses[tone],
      )}
    >
      {children}
    </span>
  );
}
