import Link from "next/link";

import { Button } from "@/components/ui/button";

function StateCard({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <section className="rounded-[28px] border border-line bg-surface p-8 shadow-[var(--card-shadow)]">
      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-hover">
        {eyebrow}
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-text">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">{description}</p>
      {actionHref && actionLabel ? (
        <div className="mt-6">
          <Link href={actionHref}>
            <Button tone="primary">{actionLabel}</Button>
          </Link>
        </div>
      ) : null}
    </section>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <StateCard eyebrow="Empty" title={title} description={description} />
  );
}

export function ErrorState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return <StateCard eyebrow="Error" title={title} description={description} />;
}

export function NoPermissionState() {
  return (
    <StateCard
      eyebrow="Restricted"
      title="当前角色暂无此页面权限"
      description="该页面已经挂入系统导航，但当前登录角色没有相应查看或执行权限。你可以切换到有权限的角色，或先回到有权限的模块继续查看。"
      actionHref="/app/inventory/current"
      actionLabel="返回当前库存"
    />
  );
}
