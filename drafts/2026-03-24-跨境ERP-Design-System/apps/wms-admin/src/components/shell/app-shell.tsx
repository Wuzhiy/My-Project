"use client";

import {
  Boxes,
  ChevronRight,
  Layers3,
  LogOut,
  Package2,
  Settings2,
  Truck,
  Warehouse,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { buildLogoutCookie } from "@/lib/session-cookie";
import { getModuleLabel, getVisibleNavigation, navigationConfig } from "@/lib/navigation";
import type { SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap = {
  package: Package2,
  boxes: Boxes,
  truck: Truck,
  workflow: Workflow,
  "sliders-horizontal": Settings2,
} as const;

function buildBreadcrumbs(pathname: string) {
  const parts = pathname.split("/").filter(Boolean).slice(1);
  if (parts.length === 0) return ["WMS"];

  if (parts[0] === "inventory") {
    const labels: Record<string, string> = {
      current: "当前库存",
      locations: "库位库存",
      batches: "批次明细",
      warnings: "库存预警",
    };
    return ["库存管理", labels[parts[1]] ?? "库存页面"];
  }

  if (parts[0] === "inbound") {
    if (parts[1] === "receipts" && parts[2] && parts[3] === "edit") {
      return ["入库管理", "收货单管理", "编辑收货单"];
    }
    if (parts[1] === "receipts" && parts[2]) {
      return ["入库管理", "收货单管理", "收货单详情"];
    }
    if (parts[1] === "receipts") {
      return ["入库管理", "收货单管理"];
    }
    if (parts[1] === "putaway-tasks") {
      return ["入库管理", "上架任务"];
    }
  }

  if (parts[0] === "products") return ["商品管理"];
  if (parts[0] === "operations") return ["库内作业"];
  if (parts[0] === "settings") return ["基础设置"];

  return [getModuleLabel(pathname)];
}

export function AppShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session: SessionUser;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const navigation = getVisibleNavigation(navigationConfig, session.role);
  const breadcrumbs = buildBreadcrumbs(pathname);

  return (
    <div className="min-h-screen bg-[var(--page-gradient)] lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="border-b border-slate-200/80 bg-white/92 px-4 py-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] backdrop-blur lg:min-h-screen lg:border-b-0 lg:border-r lg:px-5 lg:py-5">
        <div className="flex items-center gap-3 rounded-3xl border border-blue-100 bg-[linear-gradient(180deg,#ffffff_0%,#f7fbff_100%)] px-4 py-4 shadow-[var(--soft-shadow)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(14,165,233,0.96),rgba(56,189,248,0.62))] text-white shadow-sm">
            <Warehouse className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-text">海外仓 WMS</div>
            <div className="mt-1 text-xs text-text-secondary">PC 管理后台 · Phase 1</div>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
            Modules
          </div>
          <nav className="grid gap-1">
            {navigation.map((item) => {
              const Icon = iconMap[item.icon];
              const parentActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <div className="rounded-3xl border border-transparent p-1" key={item.key}>
                  <Link
                    className={cn(
                      "flex items-start gap-3 rounded-2xl px-3 py-3 transition",
                      parentActive
                        ? "bg-slate-950 text-white shadow-[0_16px_28px_rgba(15,23,42,0.22)]"
                        : "text-text hover:bg-slate-100",
                    )}
                    href={item.href}
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl",
                        parentActive ? "bg-white/12 text-white" : "bg-slate-100 text-text-secondary",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span
                        className={cn(
                          "mt-1 block text-xs leading-5",
                          parentActive ? "text-white/70" : "text-text-secondary",
                        )}
                      >
                        {item.description}
                      </span>
                    </span>
                  </Link>
                  {item.children?.length ? (
                    <div className="mt-1 grid gap-1 pl-14">
                      {item.children.map((child) => {
                        const active = pathname === child.href;
                        return (
                          <Link
                            className={cn(
                              "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition",
                              active
                                ? "bg-primary-soft text-primary-hover"
                                : "text-text-secondary hover:bg-slate-100 hover:text-text",
                            )}
                            href={child.href}
                            key={child.key}
                          >
                            <span>{child.label}</span>
                            {child.badge ? (
                              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-primary-hover shadow-sm">
                                {child.badge}
                              </span>
                            ) : null}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50/90 p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
            Session
          </div>
          <div className="mt-3 text-sm font-semibold text-text">{session.name}</div>
          <div className="mt-1 text-sm text-text-secondary">{session.roleLabel}</div>
          <div className="mt-1 text-sm text-text-secondary">{session.warehouse}</div>
          <Button
            className="mt-4 w-full justify-center"
            onClick={() => {
              document.cookie = buildLogoutCookie();
              router.push("/login");
              router.refresh();
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            退出登录
          </Button>
        </div>
      </aside>

      <div className="min-w-0 px-4 py-4 lg:px-6 lg:py-5">
        <header className="rounded-[28px] border border-white/70 bg-white/92 px-5 py-4 shadow-[var(--soft-shadow)] backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-text-secondary">
                {breadcrumbs.map((crumb, index) => (
                  <div className="flex items-center gap-2" key={`${crumb}-${index}`}>
                    {index > 0 ? <ChevronRight className="h-3.5 w-3.5" /> : null}
                    <span>{crumb}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-sm text-text-secondary">
                一级模块固定为 5 个，当前一期样板聚焦库存管理与入库管理。
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-text-secondary">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-success" />
              当前角色：{session.roleLabel}
            </div>
          </div>
        </header>

        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
