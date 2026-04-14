"use client";

import { ArrowRight, Boxes, Layers3, Package2, Settings2, Warehouse } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sessionDirectory, buildSessionCookie } from "@/lib/session-cookie";
import type { RoleKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const roleOrder: RoleKey[] = [
  "admin",
  "inventory_manager",
  "inbound_operator",
  "viewer",
];

const moduleCards = [
  { label: "商品管理", icon: Package2 },
  { label: "库存管理", icon: Boxes },
  { label: "入库管理", icon: Warehouse },
  { label: "库内作业", icon: Layers3 },
  { label: "基础设置", icon: Settings2 },
];

export function LoginScreen() {
  const router = useRouter();
  const [role, setRole] = useState<RoleKey>("inventory_manager");
  const [companyCode, setCompanyCode] = useState("WMS-DEMO");

  return (
    <main className="min-h-screen bg-[var(--page-gradient)] px-4 py-6 lg:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="relative overflow-hidden rounded-[32px] border border-white/70 bg-white/90 p-8 shadow-[var(--card-shadow)] backdrop-blur xl:p-10">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_52%)]" />
          <div className="relative flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center rounded-full border border-blue-200 bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary-hover">
                Overseas Warehouse WMS
              </div>
              <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-0.05em] text-text xl:text-5xl">
                用 schema 驱动页面，而不是让每个模块从空白开始长 UI。
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-text-secondary">
                这一版前端工程把商品管理、库存管理、入库管理、库内作业、基础设置统一挂进同一个 WMS 壳层，
                并以库存管理和入库管理作为一期样板模块。
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {moduleCards.map(({ label, icon: Icon }) => (
                <article
                  className="rounded-3xl border border-line bg-slate-50/90 p-4 shadow-[var(--soft-shadow)]"
                  key={label}
                >
                  <div className="mb-6 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-primary shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-sm font-semibold text-text">{label}</div>
                  <div className="mt-2 text-sm leading-6 text-text-secondary">
                    后续可继续从这一层扩出配置、工作台和角色差异。
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-slate-200/80 bg-slate-950 p-8 text-white shadow-[0_32px_60px_rgba(15,23,42,0.26)] xl:p-10">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">
            Demo Sign In
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
            进入海外仓 WMS 后台
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            使用模拟登录在不同角色下预览菜单显隐、页面壳层和样板模块。
          </p>

          <div className="mt-8 grid gap-4">
            <div className="grid gap-2">
              <label className="text-xs font-medium text-slate-300" htmlFor="companyCode">
                企业编码
              </label>
              <Input
                className="border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
                id="companyCode"
                onChange={(event) => setCompanyCode(event.target.value)}
                value={companyCode}
              />
            </div>

            <div className="grid gap-2">
              <div className="text-xs font-medium text-slate-300">登录角色</div>
              <div className="grid gap-3">
                {roleOrder.map((roleKey) => {
                  const roleInfo = sessionDirectory[roleKey];
                  return (
                    <button
                      className={cn(
                        "rounded-2xl border px-4 py-4 text-left transition",
                        role === roleKey
                          ? "border-sky-300 bg-sky-400/12 shadow-[0_0_0_1px_rgba(125,211,252,0.3)]"
                          : "border-slate-800 bg-slate-900/60 hover:border-slate-600",
                      )}
                      key={roleKey}
                      onClick={() => setRole(roleKey)}
                      type="button"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {roleInfo.roleLabel}
                          </div>
                          <div className="mt-1 text-sm text-slate-400">
                            {roleInfo.name} · {roleInfo.warehouse}
                          </div>
                        </div>
                        <div
                          className={cn(
                            "h-3.5 w-3.5 rounded-full border",
                            role === roleKey
                              ? "border-sky-200 bg-sky-300"
                              : "border-slate-600 bg-transparent",
                          )}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
            <div>
              <div className="text-sm font-medium text-white">将以当前角色进入</div>
              <div className="mt-1 text-sm text-slate-400">
                {sessionDirectory[role].roleLabel} · {companyCode}
              </div>
            </div>
            <Button
              className="border-sky-400 bg-sky-400 text-slate-950 hover:border-sky-300 hover:bg-sky-300"
              onClick={() => {
                document.cookie = buildSessionCookie(role);
                router.push("/app/inventory/current");
                router.refresh();
              }}
              tone="primary"
            >
              进入系统
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
