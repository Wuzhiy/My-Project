import type { ReactNode } from "react";

export type ModuleKey =
  | "products"
  | "inventory"
  | "inbound"
  | "operations"
  | "settings";

export type RoleKey =
  | "admin"
  | "inventory_manager"
  | "inbound_operator"
  | "viewer";

export type PagePattern =
  | "list"
  | "detail"
  | "form"
  | "workbench"
  | "placeholder";

export type NavIconKey =
  | "package"
  | "boxes"
  | "truck"
  | "workflow"
  | "sliders-horizontal";

export type StatusTone =
  | "draft"
  | "pending"
  | "processing"
  | "success"
  | "warning"
  | "danger"
  | "closed";

export interface PermissionRule {
  allow: RoleKey[];
}

export interface SessionUser {
  name: string;
  role: RoleKey;
  roleLabel: string;
  warehouse: string;
}

export interface NavChild {
  key: string;
  label: string;
  href: string;
  permission: PermissionRule;
  badge?: string;
}

export interface NavItem {
  key: ModuleKey;
  label: string;
  href: string;
  icon: NavIconKey;
  description: string;
  permission: PermissionRule;
  children?: NavChild[];
}

export interface SummaryCardSchema {
  key: string;
  label: string;
  value: ReactNode;
  hint?: string;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterSchema {
  key: string;
  label: string;
  type: "text" | "select";
  placeholder?: string;
  options?: FilterOption[];
}

export interface TabSchema {
  key: string;
  label: string;
  count?: number;
}

export interface ActionSchema {
  key: string;
  label: string;
  tone?: "primary" | "secondary" | "ghost";
  href?: string;
}

export interface ColumnSchema<Row extends Record<string, unknown>> {
  key: keyof Row | string;
  label: string;
  align?: "left" | "center" | "right";
  render?: (row: Row) => ReactNode;
}

export interface TableSchema<Row extends Record<string, unknown>> {
  columns: Array<ColumnSchema<Row>>;
  rows: Row[];
  emptyMessage?: string;
}

export interface BasePageSchema {
  key: string;
  module: ModuleKey;
  pattern: PagePattern;
  title: string;
  description: string;
  permission: PermissionRule;
  actions?: ActionSchema[];
}

export interface ListPageSchema<Row extends Record<string, unknown>>
  extends BasePageSchema {
  pattern: "list" | "workbench";
  summaryCards?: SummaryCardSchema[];
  filters?: FilterSchema[];
  tabs?: TabSchema[];
  table: TableSchema<Row>;
  helperText?: string;
}

export interface DetailField {
  label: string;
  value: ReactNode;
  emphasis?: boolean;
  mono?: boolean;
}

export interface DetailSection {
  key: string;
  title: string;
  description?: string;
  columns?: 2 | 3;
  fields: DetailField[];
}

export interface TimelineItem {
  time: string;
  title: string;
  description: string;
}

export interface DetailPageSchema extends BasePageSchema {
  pattern: "detail";
  summaryCards?: SummaryCardSchema[];
  sections: DetailSection[];
  timeline?: TimelineItem[];
  secondaryActions?: ActionSchema[];
}

export interface FormField {
  key: string;
  label: string;
  type: "text" | "select" | "date" | "textarea" | "number";
  placeholder?: string;
  required?: boolean;
  options?: FilterOption[];
  helpText?: string;
  minRows?: number;
}

export interface FormSection {
  key: string;
  title: string;
  description?: string;
  fields: FormField[];
}

export interface FormPageSchema<
  FormValues extends Record<string, string | number> = Record<string, string | number>,
> extends BasePageSchema {
  pattern: "form";
  notice?: string;
  sections: FormSection[];
  initialValues: FormValues;
  submitLabel: string;
  secondaryActions?: ActionSchema[];
}

export interface PlaceholderPageSchema extends BasePageSchema {
  pattern: "placeholder";
  highlight: string;
  nextSteps: string[];
}

export type PageSchema =
  | ListPageSchema<Record<string, unknown>>
  | DetailPageSchema
  | FormPageSchema
  | PlaceholderPageSchema;
