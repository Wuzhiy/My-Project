import type { StatusTone } from "@/lib/types";

export type StatusCategory =
  | "inventoryStatus"
  | "receiptStatus"
  | "putawayStatus"
  | "taskStatus"
  | "exceptionStatus";

const statusCatalog: Record<
  StatusCategory,
  Record<string, { label: string; tone: StatusTone }>
> = {
  inventoryStatus: {
    IN_STOCK: { label: "库存正常", tone: "success" },
    LOW_STOCK: { label: "库存不足", tone: "warning" },
    OUT_OF_STOCK: { label: "缺货", tone: "danger" },
    RESERVED: { label: "已预占", tone: "processing" },
    IN_TRANSIT: { label: "在途补货", tone: "processing" },
  },
  receiptStatus: {
    PENDING: { label: "待到货", tone: "pending" },
    RECEIVING: { label: "收货中", tone: "processing" },
    PARTIAL: { label: "部分到货", tone: "warning" },
    COMPLETED: { label: "已收货", tone: "success" },
  },
  putawayStatus: {
    WAITING: { label: "待上架", tone: "pending" },
    PUTAWAYING: { label: "上架中", tone: "processing" },
    DONE: { label: "已上架", tone: "success" },
  },
  taskStatus: {
    WAITING: { label: "待执行", tone: "pending" },
    RUNNING: { label: "执行中", tone: "processing" },
    BLOCKED: { label: "受阻", tone: "warning" },
    DONE: { label: "已完成", tone: "success" },
  },
  exceptionStatus: {
    OPEN: { label: "待处理", tone: "danger" },
    IN_PROGRESS: { label: "处理中", tone: "processing" },
    RESOLVED: { label: "已恢复", tone: "success" },
  },
};

export function resolveStatus(category: StatusCategory, code: string) {
  return (
    statusCatalog[category][code] ?? {
      label: code,
      tone: "closed" as const,
    }
  );
}
