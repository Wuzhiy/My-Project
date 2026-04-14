import type { DetailSection, SummaryCardSchema, TabSchema } from "@/lib/types";

export type InventoryRow = {
  sku: string;
  productName: string;
  owner: string;
  warehouse: string;
  location: string;
  sellableQty: number;
  onHandQty: number;
  reservedQty: number;
  inboundQty: number;
  safetyStock: number;
  inventoryStatus: string;
  updatedAt: string;
};

export type LocationRow = {
  locationCode: string;
  area: string;
  warehouse: string;
  skuCount: number;
  onHandQty: number;
  occupiedRate: string;
  exceptionStatus: string;
  updatedAt: string;
};

export type BatchRow = {
  batchNo: string;
  sku: string;
  warehouse: string;
  expiryDate: string;
  sellableQty: number;
  holdQty: number;
  inventoryStatus: string;
  updatedAt: string;
};

export type ReceiptRow = {
  receiptId: string;
  asnNo: string;
  owner: string;
  warehouse: string;
  dock: string;
  expectedArrival: string;
  receivedQty: number;
  totalQty: number;
  receiptStatus: string;
  putawayStatus: string;
  updatedAt: string;
};

export type PutawayTaskRow = {
  taskId: string;
  receiptId: string;
  warehouse: string;
  fromArea: string;
  targetLocation: string;
  skuCount: number;
  assignee: string;
  dueAt: string;
  taskStatus: string;
};

const inventoryRows: InventoryRow[] = [
  {
    sku: "SKU-MAG-15-BK",
    productName: "MagSafe 透明壳 黑色",
    owner: "NorthPeak",
    warehouse: "洛杉矶海外仓",
    location: "A-01-03",
    sellableQty: 1820,
    onHandQty: 1936,
    reservedQty: 116,
    inboundQty: 0,
    safetyStock: 800,
    inventoryStatus: "IN_STOCK",
    updatedAt: "2026-04-01 10:24",
  },
  {
    sku: "SKU-HUB-8IN1",
    productName: "USB-C 多口拓展坞 8 合 1",
    owner: "NorthPeak",
    warehouse: "洛杉矶海外仓",
    location: "B-02-08",
    sellableQty: 134,
    onHandQty: 164,
    reservedQty: 30,
    inboundQty: 120,
    safetyStock: 180,
    inventoryStatus: "LOW_STOCK",
    updatedAt: "2026-04-01 09:52",
  },
  {
    sku: "SKU-CAM-4K",
    productName: "运动相机双屏版",
    owner: "PeakWave",
    warehouse: "英国中转仓",
    location: "C-05-02",
    sellableQty: 540,
    onHandQty: 640,
    reservedQty: 100,
    inboundQty: 60,
    safetyStock: 400,
    inventoryStatus: "RESERVED",
    updatedAt: "2026-04-01 09:10",
  },
  {
    sku: "SKU-CASE-16P",
    productName: "折叠支架手机壳",
    owner: "NorthPeak",
    warehouse: "德国退货仓",
    location: "R-01-11",
    sellableQty: 0,
    onHandQty: 12,
    reservedQty: 12,
    inboundQty: 0,
    safetyStock: 120,
    inventoryStatus: "OUT_OF_STOCK",
    updatedAt: "2026-04-01 08:36",
  },
  {
    sku: "SKU-BATT-CAM",
    productName: "运动相机备用电池",
    owner: "PeakWave",
    warehouse: "英国中转仓",
    location: "D-02-04",
    sellableQty: 420,
    onHandQty: 420,
    reservedQty: 0,
    inboundQty: 240,
    safetyStock: 150,
    inventoryStatus: "IN_TRANSIT",
    updatedAt: "2026-04-01 07:58",
  },
];

const receiptRows: ReceiptRow[] = [
  {
    receiptId: "INB-20260401-001",
    asnNo: "ASN-APR-001",
    owner: "NorthPeak",
    warehouse: "洛杉矶海外仓",
    dock: "3 号月台",
    expectedArrival: "2026-04-01",
    receivedQty: 320,
    totalQty: 460,
    receiptStatus: "RECEIVING",
    putawayStatus: "PUTAWAYING",
    updatedAt: "2026-04-01 10:20",
  },
  {
    receiptId: "INB-20260401-002",
    asnNo: "ASN-APR-002",
    owner: "PeakWave",
    warehouse: "英国中转仓",
    dock: "1 号月台",
    expectedArrival: "2026-04-01",
    receivedQty: 180,
    totalQty: 180,
    receiptStatus: "COMPLETED",
    putawayStatus: "DONE",
    updatedAt: "2026-04-01 09:14",
  },
  {
    receiptId: "INB-20260331-018",
    asnNo: "ASN-MAR-018",
    owner: "NorthPeak",
    warehouse: "洛杉矶海外仓",
    dock: "5 号月台",
    expectedArrival: "2026-03-31",
    receivedQty: 42,
    totalQty: 120,
    receiptStatus: "PARTIAL",
    putawayStatus: "WAITING",
    updatedAt: "2026-04-01 08:48",
  },
  {
    receiptId: "INB-20260331-011",
    asnNo: "ASN-MAR-011",
    owner: "PeakWave",
    warehouse: "德国退货仓",
    dock: "2 号月台",
    expectedArrival: "2026-04-02",
    receivedQty: 0,
    totalQty: 260,
    receiptStatus: "PENDING",
    putawayStatus: "WAITING",
    updatedAt: "2026-04-01 07:42",
  },
];

const putawayTasks: PutawayTaskRow[] = [
  {
    taskId: "PA-001",
    receiptId: "INB-20260401-001",
    warehouse: "洛杉矶海外仓",
    fromArea: "收货暂存区",
    targetLocation: "A-01-03 / A-01-04",
    skuCount: 12,
    assignee: "周明",
    dueAt: "2026-04-01 11:30",
    taskStatus: "RUNNING",
  },
  {
    taskId: "PA-002",
    receiptId: "INB-20260331-018",
    warehouse: "洛杉矶海外仓",
    fromArea: "质检缓冲区",
    targetLocation: "B-02-08",
    skuCount: 5,
    assignee: "陈航",
    dueAt: "2026-04-01 12:10",
    taskStatus: "WAITING",
  },
  {
    taskId: "PA-003",
    receiptId: "INB-20260401-002",
    warehouse: "英国中转仓",
    fromArea: "收货暂存区",
    targetLocation: "D-02-04",
    skuCount: 3,
    assignee: "许婷",
    dueAt: "2026-04-01 10:00",
    taskStatus: "DONE",
  },
  {
    taskId: "PA-004",
    receiptId: "INB-20260331-011",
    warehouse: "德国退货仓",
    fromArea: "待收货队列",
    targetLocation: "R-01-11",
    skuCount: 8,
    assignee: "王森",
    dueAt: "2026-04-01 15:00",
    taskStatus: "BLOCKED",
  },
];

const locationRows: LocationRow[] = [
  {
    locationCode: "A-01-03",
    area: "拣选区",
    warehouse: "洛杉矶海外仓",
    skuCount: 18,
    onHandQty: 1936,
    occupiedRate: "82%",
    exceptionStatus: "RESOLVED",
    updatedAt: "2026-04-01 10:24",
  },
  {
    locationCode: "B-02-08",
    area: "补货区",
    warehouse: "洛杉矶海外仓",
    skuCount: 9,
    onHandQty: 164,
    occupiedRate: "64%",
    exceptionStatus: "OPEN",
    updatedAt: "2026-04-01 09:52",
  },
  {
    locationCode: "C-05-02",
    area: "高值区",
    warehouse: "英国中转仓",
    skuCount: 12,
    onHandQty: 640,
    occupiedRate: "73%",
    exceptionStatus: "IN_PROGRESS",
    updatedAt: "2026-04-01 09:10",
  },
  {
    locationCode: "R-01-11",
    area: "退货区",
    warehouse: "德国退货仓",
    skuCount: 4,
    onHandQty: 12,
    occupiedRate: "26%",
    exceptionStatus: "OPEN",
    updatedAt: "2026-04-01 08:36",
  },
];

const batchRows: BatchRow[] = [
  {
    batchNo: "BATCH-LA-240401-01",
    sku: "SKU-MAG-15-BK",
    warehouse: "洛杉矶海外仓",
    expiryDate: "2027-03-31",
    sellableQty: 1120,
    holdQty: 0,
    inventoryStatus: "IN_STOCK",
    updatedAt: "2026-04-01 10:24",
  },
  {
    batchNo: "BATCH-LA-240328-09",
    sku: "SKU-HUB-8IN1",
    warehouse: "洛杉矶海外仓",
    expiryDate: "2027-01-15",
    sellableQty: 134,
    holdQty: 30,
    inventoryStatus: "LOW_STOCK",
    updatedAt: "2026-04-01 09:52",
  },
  {
    batchNo: "BATCH-UK-240401-04",
    sku: "SKU-BATT-CAM",
    warehouse: "英国中转仓",
    expiryDate: "2027-04-01",
    sellableQty: 420,
    holdQty: 0,
    inventoryStatus: "IN_TRANSIT",
    updatedAt: "2026-04-01 07:58",
  },
  {
    batchNo: "BATCH-DE-240325-11",
    sku: "SKU-CASE-16P",
    warehouse: "德国退货仓",
    expiryDate: "2026-09-30",
    sellableQty: 0,
    holdQty: 12,
    inventoryStatus: "OUT_OF_STOCK",
    updatedAt: "2026-04-01 08:36",
  },
];

function buildInventorySummary(): SummaryCardSchema[] {
  const totalSellable = inventoryRows.reduce((sum, row) => sum + row.sellableQty, 0);
  const totalInbound = inventoryRows.reduce((sum, row) => sum + row.inboundQty, 0);
  const warningSku = inventoryRows.filter((row) =>
    ["LOW_STOCK", "OUT_OF_STOCK"].includes(row.inventoryStatus),
  ).length;

  return [
    { key: "skuCount", label: "库存 SKU", value: inventoryRows.length, hint: "当前筛选结果" },
    { key: "sellable", label: "可售库存", value: totalSellable, hint: "聚合跨仓可售数量" },
    { key: "warning", label: "预警 SKU", value: warningSku, hint: "库存不足与缺货" },
    { key: "inbound", label: "在途补货", value: totalInbound, hint: "已创建 ASN 未完全入仓" },
  ];
}

function buildInventoryTabs(): TabSchema[] {
  return [
    { key: "all", label: "全部", count: inventoryRows.length },
    {
      key: "warning",
      label: "预警",
      count: inventoryRows.filter((row) =>
        ["LOW_STOCK", "OUT_OF_STOCK"].includes(row.inventoryStatus),
      ).length,
    },
    {
      key: "transit",
      label: "在途",
      count: inventoryRows.filter((row) => row.inventoryStatus === "IN_TRANSIT").length,
    },
  ];
}

function buildReceiptSummary(): SummaryCardSchema[] {
  return [
    { key: "receipts", label: "今日收货单", value: receiptRows.length, hint: "含待到货与收货中" },
    {
      key: "receiving",
      label: "收货中",
      value: receiptRows.filter((row) => row.receiptStatus === "RECEIVING").length,
      hint: "需要持续跟进月台处理进度",
    },
    {
      key: "putawayWaiting",
      label: "待上架任务",
      value: putawayTasks.filter((row) => row.taskStatus !== "DONE").length,
      hint: "来自已到货待上架波次",
    },
  ];
}

function buildReceiptTabs(): TabSchema[] {
  return [
    { key: "all", label: "全部", count: receiptRows.length },
    {
      key: "receiving",
      label: "收货中",
      count: receiptRows.filter((row) => row.receiptStatus === "RECEIVING").length,
    },
    {
      key: "pending",
      label: "待到货",
      count: receiptRows.filter((row) => row.receiptStatus === "PENDING").length,
    },
  ];
}

export function getInventoryCurrentContract() {
  return {
    summaryCards: buildInventorySummary(),
    tabs: buildInventoryTabs(),
    rows: inventoryRows,
  };
}

export function getInventoryLocationContract() {
  return { rows: locationRows };
}

export function getInventoryBatchContract() {
  return { rows: batchRows };
}

export function getInventoryWarningContract() {
  return {
    rows: inventoryRows.filter((row) =>
      ["LOW_STOCK", "OUT_OF_STOCK", "IN_TRANSIT"].includes(row.inventoryStatus),
    ),
  };
}

export function getReceiptListContract() {
  return {
    summaryCards: buildReceiptSummary(),
    tabs: buildReceiptTabs(),
    rows: receiptRows,
  };
}

export function getReceiptDetailContract(receiptId: string) {
  const record = receiptRows.find((item) => item.receiptId === receiptId);
  if (!record) return null;

  const sections: DetailSection[] = [
    {
      key: "base",
      title: "基础信息",
      columns: 3,
      fields: [
        { label: "收货单号", value: record.receiptId, mono: true },
        { label: "ASN 单号", value: record.asnNo, mono: true },
        { label: "货主", value: record.owner },
        { label: "仓库", value: record.warehouse },
        { label: "月台", value: record.dock },
        { label: "预计到货日", value: record.expectedArrival },
      ],
    },
    {
      key: "execution",
      title: "执行概览",
      columns: 3,
      fields: [
        { label: "已收 / 应收", value: `${record.receivedQty} / ${record.totalQty}`, emphasis: true },
        { label: "收货状态", value: record.receiptStatus },
        { label: "上架状态", value: record.putawayStatus },
        { label: "最后更新时间", value: record.updatedAt },
        { label: "处理波次", value: "2 个 SKU 组" },
        { label: "异常提醒", value: record.receiptStatus === "PARTIAL" ? "仍有尾货待到仓" : "暂无异常" },
      ],
    },
  ];

  const timeline = [
    {
      time: record.updatedAt,
      title: "月台进度更新",
      description:
        record.receiptStatus === "COMPLETED"
          ? "整单完成收货并已同步触发上架完成。"
          : "现场收货进度已回传 WMS，正在刷新上架与库位任务。",
    },
    {
      time: `${record.expectedArrival} 08:20`,
      title: "ASN 到仓确认",
      description: `${record.owner} 货主的入仓车辆已在 ${record.dock} 进入待收货队列。`,
    },
    {
      time: `${record.expectedArrival} 07:40`,
      title: "收货波次生成",
      description: "系统已按 SKU 体积与质检需求切分收货波次。",
    },
  ];

  return {
    record,
    summaryCards: [
      { key: "received", label: "已收数量", value: record.receivedQty, hint: "按明细累计" },
      { key: "remaining", label: "待收数量", value: record.totalQty - record.receivedQty, hint: "待后续月台处理" },
      { key: "sku", label: "预计 SKU", value: record.receiptId === "INB-20260401-001" ? 12 : 8, hint: "按入仓单预报" },
    ],
    sections,
    timeline,
  };
}

export function getReceiptFormContract(receiptId?: string) {
  const editTarget = receiptId
    ? receiptRows.find((item) => item.receiptId === receiptId)
    : null;

  return {
    initialValues: {
      receiptId: editTarget?.receiptId ?? "AUTO",
      owner: editTarget?.owner ?? "NorthPeak",
      warehouse: editTarget?.warehouse ?? "洛杉矶海外仓",
      supplier: editTarget?.owner === "PeakWave" ? "PeakWave 供应团队" : "NorthPeak 供应团队",
      expectedArrival: editTarget?.expectedArrival ?? "2026-04-02",
      dock: editTarget?.dock ?? "3 号月台",
      plannedQty: editTarget?.totalQty ?? 240,
      remark:
        editTarget?.receiptStatus === "PARTIAL"
          ? "保留尾货二次到仓窗口，先收已到货部分。"
          : "优先分配至加急上架队列。",
    },
  };
}

export function getPutawayTaskContract() {
  return { rows: putawayTasks };
}
