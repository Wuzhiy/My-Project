(function attachTransferOrderStore(global) {
  const STORAGE_KEY = "transfer-order-store-v1";
  const SEQUENCE_KEY = "transfer-order-sequence-v1";
  const FALLBACK_DATE = "2026-03-26";
  const TRANSPORT_MODE_OPTIONS = ["海运", "空运", "陆运", "铁运", "空"];

  const seedOrders = [
    {
      transferNo: "DB20260326-0001",
      documentStatus: "PENDING",
      manualCompleted: false,
      transportMode: "空运",
      createdBy: "张玲",
      createdAt: "2026-03-26 09:18",
      updatedAt: "2026-03-26 09:18",
      fromWarehouse: "深圳成品仓",
      toWarehouse: "洛杉矶中转仓",
      expectedArrivalDate: "2026-03-29",
      creatorTeam: "北美供应链一组",
      remark: "北美活动补货波次，需在航班截仓前完成审核与配货。",
      lines: [
        { sku: "SKU-MAG-15-BK", name: "MagSafe 透明壳 黑色", planQty: 120, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-CABLE-C2L", name: "Type-C to Lightning 数据线", planQty: 140, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-GAN-65W", name: "65W 氮化镓充电器", planQty: 60, receivedQty: 0, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-26 09:18", title: "调拨单创建", desc: "张玲基于北美活动备货清单生成调拨单。" }
      ]
    },
    {
      transferNo: "DB20260326-0002",
      documentStatus: "PENDING_REVIEW",
      manualCompleted: false,
      transportMode: "海运",
      createdBy: "李慧",
      createdAt: "2026-03-26 10:42",
      updatedAt: "2026-03-26 11:05",
      fromWarehouse: "华东保税仓",
      toWarehouse: "英国中转仓",
      expectedArrivalDate: "2026-03-30",
      creatorTeam: "英国渠道组",
      remark: "英国活动加急补货，已提交审核等待仓储负责人确认。",
      lines: [
        { sku: "SKU-ANC-PRO", name: "蓝牙耳机 ANC 旗舰版", planQty: 96, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-CHG-30W", name: "30W 快充头", planQty: 54, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-CASE-16P", name: "折叠支架手机壳", planQty: 36, receivedQty: 0, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-26 10:42", title: "调拨单创建", desc: "李慧创建英国仓调拨单。" },
        { time: "2026-03-26 11:05", title: "提交审核", desc: "单据已提交审核，等待仓储负责人处理。" }
      ]
    },
    {
      transferNo: "DB20260325-0018",
      documentStatus: "PENDING_PICK",
      manualCompleted: false,
      transportMode: "陆运",
      createdBy: "王钰",
      createdAt: "2026-03-25 13:30",
      updatedAt: "2026-03-26 08:35",
      fromWarehouse: "深圳前置仓",
      toWarehouse: "德国退货仓",
      expectedArrivalDate: "2026-03-28",
      creatorTeam: "欧洲备货组",
      remark: "调出仓已确认库存，等待波次配货。",
      lines: [
        { sku: "SKU-PJ-MINI", name: "便携投影仪 mini", planQty: 48, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-TRIPOD", name: "折叠投影支架", planQty: 36, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-HDMI-2M", name: "HDMI 高清线 2m", planQty: 36, receivedQty: 0, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-25 13:30", title: "调拨单创建", desc: "王钰创建德国退货仓补货单。" },
        { time: "2026-03-26 08:35", title: "审核通过", desc: "仓储负责人审核通过，等待调出仓配货。" }
      ]
    },
    {
      transferNo: "DB20260325-0014",
      documentStatus: "PENDING_TRANSFER",
      manualCompleted: false,
      transportMode: "空运",
      createdBy: "陈琳",
      createdAt: "2026-03-25 09:06",
      updatedAt: "2026-03-26 09:54",
      fromWarehouse: "广州备货仓",
      toWarehouse: "达拉斯仓",
      expectedArrivalDate: "2026-03-27",
      creatorTeam: "北美供应链二组",
      remark: "配货与发运完成，等待调入仓开始收货。",
      lines: [
        { sku: "SKU-GAN-65W", name: "65W 氮化镓充电器", planQty: 120, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-CABLE-C2L", name: "Type-C to Lightning 数据线", planQty: 84, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-MAG-15-BK", name: "MagSafe 透明壳 黑色", planQty: 60, receivedQty: 0, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-25 09:06", title: "调拨单创建", desc: "陈琳创建达拉斯仓补货单。" },
        { time: "2026-03-25 12:18", title: "审核通过", desc: "单据审核完成，进入待配货状态。" },
        { time: "2026-03-25 18:52", title: "调拨发运", desc: "调出仓完成发运，主状态切换为待调拨。" }
      ]
    },
    {
      transferNo: "DB20260324-0009",
      documentStatus: "PENDING_TRANSFER",
      manualCompleted: false,
      transportMode: "海运",
      createdBy: "周南",
      createdAt: "2026-03-24 15:42",
      updatedAt: "2026-03-26 14:20",
      fromWarehouse: "深圳成品仓",
      toWarehouse: "美西仓",
      expectedArrivalDate: "2026-03-26",
      creatorTeam: "北美供应链二组",
      remark: "本单已完成两批收货，尾货仍有 32 件待入仓，需确认是否继续等待到仓。",
      lines: [
        { sku: "SKU-HUB-8IN1", name: "USB-C 多口拓展坞 8 合 1", planQty: 220, receivedQty: 220, closedQty: 0 },
        { sku: "SKU-PJ-MINI", name: "便携投影仪 mini", planQty: 140, receivedQty: 118, closedQty: 0 },
        { sku: "SKU-CAM-4K", name: "运动相机双屏版", planQty: 140, receivedQty: 130, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-26 14:20", title: "第二批收货完成", desc: "调入仓完成 148 件收货，系统累计已收 468 件。" },
        { time: "2026-03-25 18:02", title: "第一批收货完成", desc: "首批 320 件已在美西仓完成入仓上架。" },
        { time: "2026-03-25 10:16", title: "调拨发运", desc: "调出仓完成发运，主状态切换为待调拨。" },
        { time: "2026-03-24 17:10", title: "配货完成", desc: "配货、复核与装箱全部完成，等待发运。" },
        { time: "2026-03-24 15:42", title: "调拨单创建", desc: "周南从备货建议生成调拨单。" }
      ]
    },
    {
      transferNo: "DB20260323-0006",
      documentStatus: "COMPLETED",
      manualCompleted: false,
      transportMode: "铁运",
      createdBy: "张玲",
      createdAt: "2026-03-23 11:12",
      updatedAt: "2026-03-26 10:06",
      fromWarehouse: "华东保税仓",
      toWarehouse: "德国中转仓",
      expectedArrivalDate: "2026-03-26",
      creatorTeam: "欧洲备货组",
      remark: "整单已完成收货，可进入后续结算或分析环节。",
      lines: [
        { sku: "SKU-CAM-4K", name: "运动相机双屏版", planQty: 50, receivedQty: 50, closedQty: 0 },
        { sku: "SKU-BATT-CAM", name: "运动相机备用电池", planQty: 40, receivedQty: 40, closedQty: 0 },
        { sku: "SKU-CASE-CAM", name: "运动相机防水壳", planQty: 30, receivedQty: 30, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-26 10:06", title: "整单收货完成", desc: "本单全部到货并完成入仓，调拨流程结束。" },
        { time: "2026-03-25 09:28", title: "调拨发运", desc: "调出仓完成发运，开始等待收货。" }
      ]
    },
    {
      transferNo: "DB20260322-0003",
      documentStatus: "COMPLETED",
      manualCompleted: true,
      transportMode: "空",
      createdBy: "李慧",
      createdAt: "2026-03-22 16:36",
      updatedAt: "2026-03-25 18:22",
      fromWarehouse: "义乌周转仓",
      toWarehouse: "英国中转仓",
      expectedArrivalDate: "2026-03-25",
      creatorTeam: "英国渠道组",
      remark: "尾货在运输途中破损，经仓储主管确认不再继续收货，已按实收数量完结。",
      lines: [
        { sku: "SKU-WATCH-42-BK", name: "智能手表硅胶表带 黑色", planQty: 80, receivedQty: 80, closedQty: 0 },
        { sku: "SKU-WATCH-42-WH", name: "智能手表硅胶表带 白色", planQty: 68, receivedQty: 64, closedQty: 4 },
        { sku: "SKU-WATCH-42-NV", name: "智能手表硅胶表带 海军蓝", planQty: 40, receivedQty: 32, closedQty: 8 }
      ],
      timeline: [
        { time: "2026-03-25 18:22", title: "人工结束到货", desc: "仓储主管确认剩余 12 件无需继续收货，单据按实收数量完结。" },
        { time: "2026-03-25 14:36", title: "第二批收货完成", desc: "完成 68 件收货，累计已收 176 件。" },
        { time: "2026-03-24 10:08", title: "第一批收货完成", desc: "完成 108 件收货，累计已收 108 件。" },
        { time: "2026-03-23 08:25", title: "调拨发运", desc: "调出仓完成发运，进入待调拨状态。" }
      ]
    },
    {
      transferNo: "DB20260321-0001",
      documentStatus: "CANCELLED",
      manualCompleted: false,
      transportMode: "陆运",
      createdBy: "王钰",
      createdAt: "2026-03-21 09:25",
      updatedAt: "2026-03-22 12:10",
      fromWarehouse: "深圳成品仓",
      toWarehouse: "法国中转仓",
      expectedArrivalDate: "2026-03-27",
      creatorTeam: "欧洲备货组",
      remark: "营销活动取消，调拨单同步作废。",
      lines: [
        { sku: "SKU-CASE-16P", name: "折叠支架手机壳", planQty: 36, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-CASE-16P-CLR", name: "透明支架手机壳", planQty: 24, receivedQty: 0, closedQty: 0 },
        { sku: "SKU-GLASS-16P", name: "钢化膜 2 片装", planQty: 20, receivedQty: 0, closedQty: 0 }
      ],
      timeline: [
        { time: "2026-03-22 12:10", title: "调拨单取消", desc: "上游需求取消，单据已终止。" },
        { time: "2026-03-21 09:25", title: "调拨单创建", desc: "王钰创建法国中转仓调拨单。" }
      ]
    }
  ];

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function getStorage() {
    try {
      return global.localStorage;
    } catch (error) {
      return null;
    }
  }

  function loadJson(key) {
    const storage = getStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveJson(key, data) {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(key, JSON.stringify(data));
  }

  function getNowTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hour = String(now.getHours()).padStart(2, "0");
    const minute = String(now.getMinutes()).padStart(2, "0");
    const second = String(now.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  }

  function getTodayDatePart() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function normalizeLines(lines) {
    return (Array.isArray(lines) ? lines : []).map((line) => ({
      sku: String(line.sku || "").trim(),
      name: String(line.name || "").trim(),
      planQty: Number(line.planQty || 0),
      receivedQty: Number(line.receivedQty || 0),
      closedQty: Number(line.closedQty || 0)
    }));
  }

  function deriveItemPreview(lines) {
    if (!lines.length) return "暂无明细";
    if (lines.length === 1) return `${lines[0].name || lines[0].sku} 1 个 SKU`;
    return `${lines[0].name || lines[0].sku}等 ${lines.length} 个 SKU`;
  }

  function deriveSkuKeyword(lines) {
    return lines.map((line) => `${line.sku} / ${line.name}`).join(" ");
  }

  function deriveReceiptStatus(order, transferQty, receivedQty) {
    if (order.manualCompleted) {
      return "COMPLETED";
    }
    if (receivedQty <= 0) {
      return "NOT_RECEIVED";
    }
    if (receivedQty >= transferQty) {
      return "COMPLETED";
    }
    return "PARTIALLY_RECEIVED";
  }

  function normalizeTransportMode(value) {
    const normalized = String(value || "").trim();
    return TRANSPORT_MODE_OPTIONS.includes(normalized) ? normalized : "空";
  }

  function normalizeOrder(rawOrder) {
    const lines = normalizeLines(rawOrder.lines);
    const transferQty = lines.reduce((sum, line) => sum + line.planQty, 0);
    const receivedQty = lines.reduce((sum, line) => sum + line.receivedQty, 0);
    const skuCount = lines.length;
    const receiptStatus = deriveReceiptStatus(rawOrder, transferQty, receivedQty);
    let documentStatus = rawOrder.documentStatus || "PENDING";
    if (documentStatus !== "CANCELLED" && (rawOrder.manualCompleted || receivedQty >= transferQty) && documentStatus === "PENDING_TRANSFER") {
      documentStatus = "COMPLETED";
    }
    return {
      transferNo: rawOrder.transferNo,
      documentStatus,
      receiptStatus,
      manualCompleted: Boolean(rawOrder.manualCompleted),
      transportMode: normalizeTransportMode(rawOrder.transportMode),
      createdBy: String(rawOrder.createdBy || "").trim(),
      createdAt: rawOrder.createdAt || `${FALLBACK_DATE} 09:00:00`,
      updatedAt: rawOrder.updatedAt || rawOrder.createdAt || `${FALLBACK_DATE} 09:00:00`,
      fromWarehouse: String(rawOrder.fromWarehouse || "").trim(),
      toWarehouse: String(rawOrder.toWarehouse || "").trim(),
      expectedArrivalDate: rawOrder.expectedArrivalDate || FALLBACK_DATE,
      creatorTeam: String(rawOrder.creatorTeam || "").trim(),
      remark: String(rawOrder.remark || "").trim(),
      completionNote: String(rawOrder.completionNote || "").trim(),
      skuCount,
      transferQty,
      receivedQty,
      itemPreview: deriveItemPreview(lines),
      skuKeyword: deriveSkuKeyword(lines),
      lines,
      timeline: Array.isArray(rawOrder.timeline) ? rawOrder.timeline.map((item) => ({
        time: item.time,
        title: item.title,
        desc: item.desc
      })) : []
    };
  }

  function loadOrders() {
    const stored = loadJson(STORAGE_KEY);
    const source = Array.isArray(stored) && stored.length ? stored : seedOrders;
    return source.map(normalizeOrder).sort((a, b) => `${b.updatedAt}${b.transferNo}`.localeCompare(`${a.updatedAt}${a.transferNo}`));
  }

  function persistOrders(orders) {
    saveJson(STORAGE_KEY, orders.map(normalizeOrder));
  }

  function getOrders() {
    return clone(loadOrders());
  }

  function getOrderById(id) {
    return clone(loadOrders().find((order) => order.transferNo === id) || null);
  }

  function getWarehouseOptions() {
    const values = loadOrders().flatMap((order) => [order.fromWarehouse, order.toWarehouse]).filter(Boolean);
    return [...new Set(values)];
  }

  function getCreatorOptions() {
    return [...new Set(loadOrders().map((order) => order.createdBy).filter(Boolean))];
  }

  function getTransportModeOptions() {
    return [...TRANSPORT_MODE_OPTIONS];
  }

  function getNextSequence(timestamp) {
    const datePart = (timestamp || getNowTimestamp()).slice(0, 10).replaceAll("-", "");
    const stored = loadJson(SEQUENCE_KEY) || {};
    const seededMax = seedOrders
      .filter((order) => order.transferNo.startsWith(`DB${datePart}-`))
      .reduce((max, order) => Math.max(max, Number(order.transferNo.split("-")[1] || 0)), 0);
    const current = Math.max(Number(stored[datePart] || 0), seededMax);
    const next = current + 1;
    stored[datePart] = next;
    saveJson(SEQUENCE_KEY, stored);
    return `DB${datePart}-${String(next).padStart(4, "0")}`;
  }

  function createOrder(payload) {
    const now = getNowTimestamp();
    const transferNo = getNextSequence(now);
    const lines = normalizeLines(payload.lines).filter((line) => line.sku && line.name && line.planQty > 0);
    const documentStatus = payload.submitForReview ? "PENDING_REVIEW" : "PENDING";
    const timeline = [
      {
        time: now,
        title: "调拨单创建",
        desc: `${payload.createdBy} 创建调拨单，调拨路径为 ${payload.fromWarehouse} → ${payload.toWarehouse}。`
      }
    ];

    if (payload.submitForReview) {
      timeline.unshift({
        time: now,
        title: "提交审核",
        desc: `${payload.createdBy} 提交调拨单审核，等待仓储负责人处理。`
      });
    }

    const order = normalizeOrder({
      transferNo,
      documentStatus,
      manualCompleted: false,
      transportMode: payload.transportMode,
      createdBy: payload.createdBy,
      createdAt: now,
      updatedAt: now,
      fromWarehouse: payload.fromWarehouse,
      toWarehouse: payload.toWarehouse,
      expectedArrivalDate: payload.expectedArrivalDate,
      creatorTeam: payload.creatorTeam,
      remark: payload.remark,
      lines,
      timeline
    });

    const orders = loadOrders();
    orders.unshift(order);
    persistOrders(orders);
    return clone(order);
  }

  function applyReceipt(params) {
    const orders = loadOrders();
    const index = orders.findIndex((order) => order.transferNo === params.id);
    if (index < 0) {
      return null;
    }

    const order = orders[index];
    const now = getNowTimestamp();
    const operator = String(params.operator || "仓储主管").trim();
    const batch = String(params.batch || "").trim();
    const remark = String(params.remark || "").trim();
    const lineValues = Array.isArray(params.lineValues) ? params.lineValues : [];

    if (params.mode === "complete") {
      let totalClosedQty = 0;
      order.lines = order.lines.map((line, lineIndex) => {
        const remain = Math.max(line.planQty - line.receivedQty - line.closedQty, 0);
        const nextClosed = Math.max(Math.min(Number(lineValues[lineIndex] || 0), remain), 0);
        totalClosedQty += nextClosed;
        return {
          ...line,
          closedQty: line.closedQty + nextClosed
        };
      });
      order.manualCompleted = true;
      order.documentStatus = "COMPLETED";
      order.completionNote = remark || batch;
      order.updatedAt = now;
      order.timeline.unshift({
        time: now,
        title: "人工结束到货",
        desc: `${operator} 执行结束到货，关闭剩余 ${totalClosedQty} 件。${batch ? `原因：${batch}。` : ""}${remark ? `说明：${remark}` : ""}`.trim()
      });
    } else {
      let totalReceivedQty = 0;
      order.lines = order.lines.map((line, lineIndex) => {
        const remain = Math.max(line.planQty - line.receivedQty, 0);
        const nextReceived = Math.max(Math.min(Number(lineValues[lineIndex] || 0), remain), 0);
        totalReceivedQty += nextReceived;
        return {
          ...line,
          receivedQty: line.receivedQty + nextReceived
        };
      });
      order.manualCompleted = false;
      order.updatedAt = now;
      order.timeline.unshift({
        time: now,
        title: "收货提交",
        desc: `${operator} 完成本次收货 ${totalReceivedQty} 件。${batch ? `批次：${batch}。` : ""}${remark ? `备注：${remark}` : ""}`.trim()
      });
    }

    const normalized = normalizeOrder(order);
    orders.splice(index, 1, normalized);
    persistOrders(orders);
    return clone(normalized);
  }

  global.TransferOrderStore = {
    getNowTimestamp,
    getTodayDatePart,
    getOrders,
    getOrderById,
    getWarehouseOptions,
    getCreatorOptions,
    getTransportModeOptions,
    createOrder,
    applyReceipt
  };
})(window);
