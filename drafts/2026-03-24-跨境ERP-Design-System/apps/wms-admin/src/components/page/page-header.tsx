import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { ActionSchema } from "@/lib/types";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ActionSchema[];
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="grid gap-1.5">
        <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-text">{title}</h1>
        <p className="max-w-3xl text-sm leading-6 text-text-secondary">{description}</p>
      </div>
      {actions?.length ? (
        <div className="flex flex-wrap items-center gap-2">
          {actions.map((action) =>
            action.href ? (
              <Link href={action.href} key={action.key}>
                <Button tone={action.tone ?? "secondary"}>{action.label}</Button>
              </Link>
            ) : (
              <Button key={action.key} tone={action.tone ?? "secondary"}>
                {action.label}
              </Button>
            ),
          )}
        </div>
      ) : null}
    </header>
  );
}
