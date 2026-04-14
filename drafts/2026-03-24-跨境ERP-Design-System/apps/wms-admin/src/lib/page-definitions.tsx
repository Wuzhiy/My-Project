import Link from "next/link";

import { Tag } from "@/components/ui/tag";
import {
  getInventoryBatchContract,
  getInventoryCurrentContract,
  getInventoryLocationContract,
  getInventoryWarningContract,
  getPutawayTaskContract,
  getReceiptDetailContract,
  getReceiptFormContract,
  getReceiptListContract,
} from "@/lib/mock-contracts";
import { resolveStatus } from "@/lib/status";
import type { PageSchema } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

function statusTag(category: Parameters<typeof resolveStatus>[0], code: string) {
  const status = resolveStatus(category, code);
  return <Tag tone={status.tone}>{status.label}</Tag>;
}

export function resolvePageDefinition(slug: string[]): PageSchema | null {
  const normalized = slug.join("/");

  if (normalized === "inventory/current") {
    const contract = getInventoryCurrentContract();
    return {
      key: "inventory-current",
      module: "inventory",
      pattern: "workbench",
      title: "当前库存",
      description: "聚合可售、在途与预警库存，面向库存经理和入库专员的日常监控主工作台。",
      permission: {
        allow: ["admin", "inventory_manager", "inbound_operator", "viewer"],
      },
      actions: [
        { key: "refresh", label: "刷新" },
        { key: "export", label: "导出", tone: "primary" },
      ],
      summaryCards: contract.summaryCards,
      filters: [
        { key: "sku", label: "SKU", type: "text", placeholder: "输入 SKU / 商品名称" },
        { key: "warehouse", label: "仓库", type: "select", options: [
          { label: "洛杉矶海外仓", value: "la" },
          { label: "英国中转仓", value: "uk" },
          { label: "德国退货仓", value: "de" },
        ] },
        { key: "owner", label: "货主", type: "select", options: [
          { label: "NorthPeak", value: "northpeak" },
          { label: "PeakWave", value: "peakwave" },
        ] },
        { key: "status", label: "库存状态", type: "select", options: [
          { label: "库存正常", value: "IN_STOCK" },
          { label: "库存不足", value: "LOW_STOCK" },
          { label: "缺货", value: "OUT_OF_STOCK" },
          { label: "在途补货", value: "IN_TRANSIT" },
        ] },
      ],
      tabs: contract.tabs,
      table: {
        rows: contract.rows,
        columns: [
          {
            key: "sku",
            label: "SKU",
            render: (row) => (
              <div>
                <div className="font-mono text-sm font-semibold text-text">{String(row.sku)}</div>
                <div className="mt-1 text-xs text-text-secondary">{String(row.productName)}</div>
              </div>
            ),
          },
          { key: "owner", label: "货主" },
          { key: "warehouse", label: "仓库" },
          { key: "location", label: "库位" },
          { key: "sellableQty", label: "可售库存", align: "right" },
          { key: "onHandQty", label: "在库库存", align: "right" },
          { key: "reservedQty", label: "预占库存", align: "right" },
          { key: "inboundQty", label: "在途库存", align: "right" },
          { key: "safetyStock", label: "安全库存", align: "right" },
          {
            key: "inventoryStatus",
            label: "库存状态",
            render: (row) => statusTag("inventoryStatus", String(row.inventoryStatus)),
          },
          { key: "updatedAt", label: "最近更新时间" },
        ],
      },
      helperText: "后续新增库存页面时，先补字段字典与状态映射，再复用当前 workbench 模板生成。",
    };
  }

  if (normalized === "inventory/locations") {
    const contract = getInventoryLocationContract();
    return {
      key: "inventory-locations",
      module: "inventory",
      pattern: "list",
      title: "库位库存",
      description: "查看库位利用率、在库数量和异常处理状态，支撑库位补货与盘点准备。",
      permission: { allow: ["admin", "inventory_manager"] },
      actions: [{ key: "export", label: "导出", tone: "primary" }],
      filters: [
        { key: "location", label: "库位编码", type: "text", placeholder: "输入库位编码" },
        { key: "area", label: "库区", type: "select", options: [
          { label: "拣选区", value: "pick" },
          { label: "补货区", value: "replenish" },
          { label: "高值区", value: "high-value" },
          { label: "退货区", value: "returns" },
        ] },
      ],
      table: {
        rows: contract.rows,
        columns: [
          { key: "locationCode", label: "库位编码" },
          { key: "area", label: "库区" },
          { key: "warehouse", label: "仓库" },
          { key: "skuCount", label: "SKU 数", align: "right" },
          { key: "onHandQty", label: "在库数量", align: "right" },
          { key: "occupiedRate", label: "占用率", align: "right" },
          {
            key: "exceptionStatus",
            label: "异常状态",
            render: (row) => statusTag("exceptionStatus", String(row.exceptionStatus)),
          },
          { key: "updatedAt", label: "最近更新时间" },
        ],
      },
    };
  }

  if (normalized === "inventory/batches") {
    const contract = getInventoryBatchContract();
    return {
      key: "inventory-batches",
      module: "inventory",
      pattern: "list",
      title: "批次明细",
      description: "按批次追踪可售、冻结与保质期信息，作为库存明细和异常追踪入口。",
      permission: { allow: ["admin", "inventory_manager"] },
      filters: [
        { key: "batchNo", label: "批次号", type: "text", placeholder: "输入批次号" },
        { key: "warehouse", label: "仓库", type: "select", options: [
          { label: "洛杉矶海外仓", value: "la" },
          { label: "英国中转仓", value: "uk" },
          { label: "德国退货仓", value: "de" },
        ] },
      ],
      table: {
        rows: contract.rows,
        columns: [
          { key: "batchNo", label: "批次号" },
          { key: "sku", label: "SKU" },
          { key: "warehouse", label: "仓库" },
          { key: "expiryDate", label: "到期日" },
          { key: "sellableQty", label: "可售数量", align: "right" },
          { key: "holdQty", label: "冻结数量", align: "right" },
          {
            key: "inventoryStatus",
            label: "库存状态",
            render: (row) => statusTag("inventoryStatus", String(row.inventoryStatus)),
          },
          { key: "updatedAt", label: "更新时间" },
        ],
      },
    };
  }

  if (normalized === "inventory/warnings") {
    const contract = getInventoryWarningContract();
    return {
      key: "inventory-warnings",
      module: "inventory",
      pattern: "list",
      title: "库存预警",
      description: "聚焦库存不足、缺货和在途补货场景，作为每日异常处理与补货联动面板。",
      permission: { allow: ["admin", "inventory_manager", "inbound_operator"] },
      actions: [{ key: "batch-task", label: "生成补货任务", tone: "primary" }],
      table: {
        rows: contract.rows,
        columns: [
          { key: "sku", label: "SKU" },
          { key: "productName", label: "商品名称" },
          { key: "warehouse", label: "仓库" },
          { key: "sellableQty", label: "可售库存", align: "right" },
          { key: "safetyStock", label: "安全库存", align: "right" },
          { key: "inboundQty", label: "在途补货", align: "right" },
          {
            key: "inventoryStatus",
            label: "预警状态",
            render: (row) => statusTag("inventoryStatus", String(row.inventoryStatus)),
          },
        ],
      },
    };
  }

  if (normalized === "inbound/receipts") {
    const contract = getReceiptListContract();
    return {
      key: "inbound-receipts",
      module: "inbound",
      pattern: "workbench",
      title: "收货单管理",
      description: "统一查看 ASN 收货进度、月台负荷和上架衔接状态，是入库管理的核心工作台。",
      permission: { allow: ["admin", "inventory_manager", "inbound_operator", "viewer"] },
      actions: [
        { key: "refresh", label: "刷新" },
        { key: "new", label: "新建收货单", tone: "primary", href: "/app/inbound/receipts/new" },
      ],
      summaryCards: contract.summaryCards,
      tabs: contract.tabs,
      filters: [
        { key: "receiptId", label: "收货单号", type: "text", placeholder: "输入收货单号 / ASN" },
        { key: "owner", label: "货主", type: "select", options: [
          { label: "NorthPeak", value: "northpeak" },
          { label: "PeakWave", value: "peakwave" },
        ] },
        { key: "receiptStatus", label: "收货状态", type: "select", options: [
          { label: "待到货", value: "PENDING" },
          { label: "收货中", value: "RECEIVING" },
          { label: "部分到货", value: "PARTIAL" },
          { label: "已收货", value: "COMPLETED" },
        ] },
      ],
      table: {
        rows: contract.rows,
        columns: [
          {
            key: "receiptId",
            label: "收货单号",
            render: (row) => (
              <div>
                <Link
                  className="font-mono text-sm font-semibold text-primary-hover hover:text-primary"
                  href={`/app/inbound/receipts/${String(row.receiptId)}`}
                >
                  {String(row.receiptId)}
                </Link>
                <div className="mt-1 text-xs text-text-secondary">{String(row.asnNo)}</div>
              </div>
            ),
          },
          { key: "owner", label: "货主" },
          { key: "warehouse", label: "仓库" },
          { key: "dock", label: "月台" },
          { key: "expectedArrival", label: "预计到货日" },
          {
            key: "progress",
            label: "收货进度",
            render: (row) => `${formatNumber(Number(row.receivedQty))} / ${formatNumber(Number(row.totalQty))}`,
          },
          {
            key: "receiptStatus",
            label: "收货状态",
            render: (row) => statusTag("receiptStatus", String(row.receiptStatus)),
          },
          {
            key: "putawayStatus",
            label: "上架状态",
            render: (row) => statusTag("putawayStatus", String(row.putawayStatus)),
          },
          { key: "updatedAt", label: "更新时间" },
          {
            key: "actions",
            label: "操作",
            render: (row) => (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <Link
                  className="text-primary-hover hover:text-primary"
                  href={`/app/inbound/receipts/${String(row.receiptId)}`}
                >
                  查看
                </Link>
                <Link
                  className="text-text-secondary hover:text-text"
                  href={`/app/inbound/receipts/${String(row.receiptId)}/edit`}
                >
                  编辑
                </Link>
              </div>
            ),
          },
        ],
      },
    };
  }

  if (normalized === "inbound/putaway-tasks") {
    const contract = getPutawayTaskContract();
    return {
      key: "inbound-putaway",
      module: "inbound",
      pattern: "list",
      title: "上架任务",
      description: "承接收货后的库内上架任务，保证月台处理与库位落位衔接顺畅。",
      permission: { allow: ["admin", "inventory_manager", "inbound_operator"] },
      actions: [{ key: "batch-assign", label: "批量分配", tone: "primary" }],
      table: {
        rows: contract.rows,
        columns: [
          { key: "taskId", label: "任务号" },
          { key: "receiptId", label: "来源收货单" },
          { key: "warehouse", label: "仓库" },
          { key: "fromArea", label: "来源区域" },
          { key: "targetLocation", label: "目标库位" },
          { key: "skuCount", label: "SKU 数", align: "right" },
          { key: "assignee", label: "执行人" },
          { key: "dueAt", label: "截止时间" },
          {
            key: "taskStatus",
            label: "任务状态",
            render: (row) => statusTag("taskStatus", String(row.taskStatus)),
          },
        ],
      },
    };
  }

  if (slug[0] === "inbound" && slug[1] === "receipts" && slug[2] === "new") {
    const contract = getReceiptFormContract();
    return {
      key: "inbound-receipt-new",
      module: "inbound",
      pattern: "form",
      title: "新建收货单",
      description: "按货主、仓库和月台信息快速建立收货预报，用于月台到货和上架前置准备。",
      permission: { allow: ["admin", "inventory_manager", "inbound_operator"] },
      secondaryActions: [{ key: "back", label: "返回列表", href: "/app/inbound/receipts" }],
      notice: "该表单为前端演示版，保存与提交均使用本地状态模拟，不会调用后端接口。",
      sections: [
        {
          key: "basic",
          title: "基础信息",
          fields: [
            { key: "owner", label: "货主", type: "select", required: true, options: [
              { label: "NorthPeak", value: "NorthPeak" },
              { label: "PeakWave", value: "PeakWave" },
            ] },
            { key: "warehouse", label: "目标仓库", type: "select", required: true, options: [
              { label: "洛杉矶海外仓", value: "洛杉矶海外仓" },
              { label: "英国中转仓", value: "英国中转仓" },
              { label: "德国退货仓", value: "德国退货仓" },
            ] },
            { key: "supplier", label: "供应团队", type: "text", required: true },
            { key: "expectedArrival", label: "预计到货日", type: "date", required: true },
          ],
        },
        {
          key: "receiving",
          title: "收货安排",
          description: "先把月台、计划数量和执行备注收敛，后续可继续补商品明细与质检规则。",
          fields: [
            { key: "dock", label: "月台", type: "text", required: true },
            { key: "plannedQty", label: "计划总数量", type: "number", required: true },
            {
              key: "remark",
              label: "执行备注",
              type: "textarea",
              minRows: 5,
              helpText: "例如：优先加急、收货后直接转上架、需保留尾货窗口。",
            },
          ],
        },
      ],
      initialValues: contract.initialValues,
      submitLabel: "提交收货单",
    };
  }

  if (
    slug[0] === "inbound" &&
    slug[1] === "receipts" &&
    slug[3] === "edit" &&
    slug[2]
  ) {
    const contract = getReceiptFormContract(slug[2]);
    return {
      key: `inbound-receipt-edit-${slug[2]}`,
      module: "inbound",
      pattern: "form",
      title: `编辑收货单 ${slug[2]}`,
      description: "在不破坏页面模板的前提下复用新建收货单骨架，验证 AI 可持续生成编辑页。",
      permission: { allow: ["admin", "inventory_manager", "inbound_operator"] },
      secondaryActions: [
        { key: "detail", label: "查看详情", href: `/app/inbound/receipts/${slug[2]}` },
      ],
      notice: "编辑页与新建页共用同一套 schema 模板，仅替换初始值和回跳动作。",
      sections: [
        {
          key: "basic",
          title: "基础信息",
          fields: [
            { key: "owner", label: "货主", type: "select", required: true, options: [
              { label: "NorthPeak", value: "NorthPeak" },
              { label: "PeakWave", value: "PeakWave" },
            ] },
            { key: "warehouse", label: "目标仓库", type: "select", required: true, options: [
              { label: "洛杉矶海外仓", value: "洛杉矶海外仓" },
              { label: "英国中转仓", value: "英国中转仓" },
              { label: "德国退货仓", value: "德国退货仓" },
            ] },
            { key: "supplier", label: "供应团队", type: "text", required: true },
            { key: "expectedArrival", label: "预计到货日", type: "date", required: true },
          ],
        },
        {
          key: "receiving",
          title: "收货安排",
          fields: [
            { key: "dock", label: "月台", type: "text", required: true },
            { key: "plannedQty", label: "计划总数量", type: "number", required: true },
            { key: "remark", label: "执行备注", type: "textarea", minRows: 5 },
          ],
        },
      ],
      initialValues: contract.initialValues,
      submitLabel: "保存修改",
    };
  }

  if (slug[0] === "inbound" && slug[1] === "receipts" && slug[2]) {
    const contract = getReceiptDetailContract(slug[2]);
    if (!contract) return null;

    return {
      key: `inbound-receipt-${slug[2]}`,
      module: "inbound",
      pattern: "detail",
      title: `收货单详情 ${slug[2]}`,
      description: "统一承接收货单的执行概览、基础信息和处理时间线，用于校验 detail 模板稳定性。",
      permission: { allow: ["admin", "inventory_manager", "inbound_operator", "viewer"] },
      actions: [
        { key: "back", label: "返回列表", href: "/app/inbound/receipts" },
        { key: "edit", label: "编辑收货单", tone: "primary", href: `/app/inbound/receipts/${slug[2]}/edit` },
      ],
      summaryCards: contract.summaryCards,
      sections: contract.sections.map((section) => ({
        ...section,
        fields: section.fields.map((field) => ({
          ...field,
          value:
            field.label === "收货状态"
              ? statusTag("receiptStatus", String(field.value))
              : field.label === "上架状态"
                ? statusTag("putawayStatus", String(field.value))
                : field.value,
        })),
      })),
      timeline: contract.timeline,
      secondaryActions: [{ key: "edit", label: "编辑", href: `/app/inbound/receipts/${slug[2]}/edit` }],
    };
  }

  if (normalized === "products") {
    return {
      key: "products-placeholder",
      module: "products",
      pattern: "placeholder",
      title: "商品管理",
      description: "一期先挂导航与占位页，为后续商品主数据、条码和包装规则扩展保留入口。",
      permission: { allow: ["admin", "inventory_manager"] },
      highlight: "下一阶段建议先从 SKU 列表、商品详情和基础建档三页切入，继续沿用当前 schema 驱动的 list / detail / form 模式。",
      nextSteps: [
        "新增商品列表 schema，补齐货主、品牌、条码字段字典。",
        "复用详情页模板沉淀商品主数据页。",
        "补商品建档表单与包装规格配置。",
      ],
    };
  }

  if (normalized === "operations") {
    return {
      key: "operations-placeholder",
      module: "operations",
      pattern: "placeholder",
      title: "库内作业",
      description: "一期保留盘点、移库和异常处理入口，后续按岗位工作台扩展。",
      permission: { allow: ["admin", "inventory_manager"] },
      highlight: "库内作业更适合按任务流和异常闭环组织页面，建议优先落盘点任务与移库任务两个样板页。",
      nextSteps: [
        "补盘点任务列表和任务详情。",
        "补移库任务列表与执行页。",
        "把异常单纳入统一状态和反馈规范。",
      ],
    };
  }

  if (normalized === "settings") {
    return {
      key: "settings-placeholder",
      module: "settings",
      pattern: "placeholder",
      title: "基础设置",
      description: "一期仅提供入口，用于承接仓库、库位、货主、字典等系统配置。",
      permission: { allow: ["admin"] },
      highlight: "基础设置后续可以拆成主数据配置和运行参数配置两层，但入口仍复用当前 placeholder 模板承接。",
      nextSteps: [
        "补仓库与库位配置列表。",
        "补货主配置与权限映射。",
        "补状态字典与字段字典维护页。",
      ],
    };
  }

  return null;
}
