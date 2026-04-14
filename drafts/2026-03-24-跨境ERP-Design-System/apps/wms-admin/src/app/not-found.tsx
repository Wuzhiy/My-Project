import Link from "next/link";

import { ErrorState } from "@/components/page/feedback-states";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[var(--page-gradient)] px-4 py-6">
      <div className="mx-auto max-w-4xl">
        <ErrorState
          description="当前路径没有命中任何已注册的页面 schema。请返回库存管理或入库管理继续查看现有样板页。"
          title="页面不存在"
        />
        <div className="mt-4">
          <Link className="text-sm font-medium text-primary-hover hover:text-primary" href="/app/inventory/current">
            返回当前库存
          </Link>
        </div>
      </div>
    </div>
  );
}
