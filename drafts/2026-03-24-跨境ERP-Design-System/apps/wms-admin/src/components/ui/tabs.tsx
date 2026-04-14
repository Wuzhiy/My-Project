import type { TabSchema } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Tabs({
  tabs,
  activeKey,
}: {
  tabs: TabSchema[];
  activeKey?: string;
}) {
  return (
    <div className="flex min-h-12 items-center gap-5 overflow-x-auto rounded-t-2xl border-b border-line bg-slate-50/80 px-4">
      {tabs.map((tab) => {
        const active = tab.key === activeKey || (!activeKey && tab === tabs[0]);
        const label = tab.count == null ? tab.label : `${tab.label} ${tab.count}`;
        return (
          <button
            aria-label={label}
            key={tab.key}
            className={cn(
              "relative inline-flex items-center gap-2 py-3 text-sm font-medium transition",
              active ? "text-primary-hover" : "text-text-secondary hover:text-text",
            )}
            type="button"
          >
            <span aria-hidden="true">{tab.label}</span>
            {tab.count != null ? (
              <span
                aria-hidden="true"
                className="rounded-full bg-surface px-2 py-0.5 text-xs text-text-secondary shadow-sm"
              >
                {tab.count}
              </span>
            ) : null}
            {active ? (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
