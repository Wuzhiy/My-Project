import type { NavItem, RoleKey } from "@/lib/types";

export const navigationConfig: NavItem[] = [
  {
    key: "products",
    label: "商品管理",
    href: "/app/products",
    icon: "package",
    description: "维护货主商品主数据、条码和包装属性。",
    permission: { allow: ["admin", "inventory_manager"] },
  },
  {
    key: "inventory",
    label: "库存管理",
    href: "/app/inventory/current",
    icon: "boxes",
    description: "查看库存、库位、批次与库存预警。",
    permission: { allow: ["admin", "inventory_manager", "inbound_operator", "viewer"] },
    children: [
      {
        key: "currentInventory",
        label: "当前库存",
        href: "/app/inventory/current",
        permission: { allow: ["admin", "inventory_manager", "inbound_operator", "viewer"] },
      },
      {
        key: "locationInventory",
        label: "库位库存",
        href: "/app/inventory/locations",
        permission: { allow: ["admin", "inventory_manager"] },
      },
      {
        key: "batchDetails",
        label: "批次明细",
        href: "/app/inventory/batches",
        permission: { allow: ["admin", "inventory_manager"] },
      },
      {
        key: "inventoryWarnings",
        label: "库存预警",
        href: "/app/inventory/warnings",
        permission: { allow: ["admin", "inventory_manager", "inbound_operator"] },
        badge: "预警",
      },
    ],
  },
  {
    key: "inbound",
    label: "入库管理",
    href: "/app/inbound/receipts",
    icon: "truck",
    description: "追踪 ASN、收货处理与上架任务。",
    permission: { allow: ["admin", "inventory_manager", "inbound_operator", "viewer"] },
    children: [
      {
        key: "receiptList",
        label: "收货单管理",
        href: "/app/inbound/receipts",
        permission: { allow: ["admin", "inventory_manager", "inbound_operator", "viewer"] },
      },
      {
        key: "putawayTasks",
        label: "上架任务",
        href: "/app/inbound/putaway-tasks",
        permission: { allow: ["admin", "inventory_manager", "inbound_operator"] },
      },
    ],
  },
  {
    key: "operations",
    label: "库内作业",
    href: "/app/operations",
    icon: "workflow",
    description: "预留盘点、移库与异常处理作业入口。",
    permission: { allow: ["admin", "inventory_manager"] },
  },
  {
    key: "settings",
    label: "基础设置",
    href: "/app/settings",
    icon: "sliders-horizontal",
    description: "仓库、库位、货主和字典配置。",
    permission: { allow: ["admin"] },
  },
];

export function hasPermission(
  permission: { allow: RoleKey[] },
  role: RoleKey,
) {
  return permission.allow.includes(role);
}

export function getVisibleNavigation(
  navigation: NavItem[],
  role: RoleKey,
): NavItem[] {
  return navigation
    .filter((item) => hasPermission(item.permission, role))
    .map((item) => ({
      ...item,
      children: item.children?.filter((child) => hasPermission(child.permission, role)),
    }));
}

export function getModuleLabel(pathname: string) {
  const match = navigationConfig.find((item) =>
    pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return match?.label ?? "WMS";
}
