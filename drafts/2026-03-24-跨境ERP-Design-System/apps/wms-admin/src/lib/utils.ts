export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatNumber(value: number | string) {
  if (typeof value === "string") return value;
  return new Intl.NumberFormat("zh-CN").format(value);
}

export function fillTemplate(
  template: string,
  record: Record<string, unknown>,
): string {
  return template.replaceAll(/:([a-zA-Z0-9_]+)/g, (_, key: string) => {
    const value = record[key];
    return value == null ? "" : String(value);
  });
}
