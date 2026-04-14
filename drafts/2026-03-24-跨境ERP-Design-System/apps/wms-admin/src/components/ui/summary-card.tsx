import type { SummaryCardSchema } from "@/lib/types";

export function SummaryCard({ card }: { card: SummaryCardSchema }) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--soft-shadow)]">
      <div className="mb-2 text-xs font-medium text-text-secondary">{card.label}</div>
      <div className="text-3xl font-semibold tracking-tight text-text">{card.value}</div>
      {card.hint ? (
        <div className="mt-2 text-xs leading-5 text-text-secondary">{card.hint}</div>
      ) : null}
    </article>
  );
}
