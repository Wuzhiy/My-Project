import { cn, formatNumber } from "@/lib/utils";
import type { ColumnSchema } from "@/lib/types";

export function Table<Row extends Record<string, unknown>>({
  columns,
  rows,
  emptyMessage,
}: {
  columns: Array<ColumnSchema<Row>>;
  rows: Row[];
  emptyMessage?: string;
}) {
  return (
    <div className="overflow-hidden rounded-b-2xl">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={cn(
                    "border-b border-line bg-surface px-4 py-3 text-left text-xs font-semibold tracking-[0.04em] text-text-secondary",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                  )}
                  scope="col"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-surface">
            {rows.length === 0 ? (
              <tr>
                <td
                  className="px-4 py-10 text-center text-sm text-text-secondary"
                  colSpan={columns.length}
                >
                  {emptyMessage ?? "当前条件下暂无数据。"}
                </td>
              </tr>
            ) : null}
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-slate-50/70">
                {columns.map((column) => {
                  const value = row[String(column.key)];
                  return (
                    <td
                      key={String(column.key)}
                      className={cn(
                        "border-b border-line px-4 py-3 align-top text-sm text-text",
                        column.align === "right" && "text-right font-medium tabular-nums",
                        column.align === "center" && "text-center",
                      )}
                    >
                      {column.render
                        ? column.render(row)
                        : typeof value === "number"
                          ? formatNumber(value)
                          : String(value ?? "-")}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
