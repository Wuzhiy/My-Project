import { render, screen } from "@testing-library/react";

import { PageRenderer } from "@/components/page/page-renderer";
import type { ListPageSchema } from "@/lib/types";

type InventoryRow = {
  sku: string;
  warehouse: string;
  sellableQty: number;
  status: string;
};

describe("PageRenderer", () => {
  it("renders workbench sections from schema", () => {
    const schema: ListPageSchema<InventoryRow> = {
      key: "inventory-current",
      module: "inventory",
      pattern: "workbench",
      title: "当前库存",
      description: "聚合可售、在库与预警库存，支撑日常库存巡检。",
      actions: [
        { key: "export", label: "导出" },
        { key: "refresh", label: "刷新" },
      ],
      summaryCards: [
        { key: "skuCount", label: "库存 SKU", value: "2,416", hint: "当前筛选结果" },
      ],
      filters: [
        { key: "sku", label: "SKU", type: "text", placeholder: "输入 SKU / 商品名称" },
      ],
      tabs: [
        { key: "all", label: "全部", count: 1260 },
        { key: "warning", label: "预警", count: 28 },
      ],
      table: {
        columns: [
          { key: "sku", label: "SKU" },
          { key: "warehouse", label: "仓库" },
          { key: "sellableQty", label: "可售库存", align: "right" },
          { key: "status", label: "库存状态" },
        ],
        rows: [
          {
            sku: "SKU-ANK-001",
            warehouse: "洛杉矶海外仓",
            sellableQty: 1820,
            status: "库存正常",
          },
        ],
      },
    };

    render(<PageRenderer _schema={schema} />);

    expect(
      screen.getByRole("heading", {
        name: "当前库存",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("库存 SKU")).toBeInTheDocument();
    expect(screen.getByLabelText("SKU")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "全部 1260" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "可售库存" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "导出" })).toBeInTheDocument();
  });
});
