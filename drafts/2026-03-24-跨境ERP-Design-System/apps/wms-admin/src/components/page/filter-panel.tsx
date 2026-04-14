import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { FilterSchema } from "@/lib/types";

export function FilterPanel({ filters }: { filters: FilterSchema[] }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-[var(--soft-shadow)]">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {filters.map((filter) => {
          const fieldId = `filter-${filter.key}`;
          return (
            <div className="grid gap-2" key={filter.key}>
              <label
                className="text-xs font-medium text-text-secondary"
                htmlFor={fieldId}
              >
                {filter.label}
              </label>
              {filter.type === "select" ? (
                <Select defaultValue="" id={fieldId}>
                  <option value="">全部</option>
                  {filter.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input id={fieldId} placeholder={filter.placeholder} />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button>重置</Button>
        <Button tone="primary">查询</Button>
      </div>
    </section>
  );
}
