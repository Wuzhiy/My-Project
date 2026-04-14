import { getVisibleNavigation, navigationConfig } from "@/lib/navigation";

describe("getVisibleNavigation", () => {
  it("returns all five top-level modules for admin users", () => {
    const visible = getVisibleNavigation(navigationConfig, "admin");

    expect(visible.map((item) => item.key)).toEqual([
      "products",
      "inventory",
      "inbound",
      "operations",
      "settings",
    ]);
  });

  it("keeps only permitted modules and children for inbound operators", () => {
    const visible = getVisibleNavigation(navigationConfig, "inbound_operator");

    expect(visible.map((item) => item.key)).toEqual(["inventory", "inbound"]);
    expect(visible.find((item) => item.key === "inventory")?.children).toEqual([
      expect.objectContaining({ key: "currentInventory" }),
      expect.objectContaining({ key: "inventoryWarnings" }),
    ]);
    expect(visible.find((item) => item.key === "inbound")?.children).toEqual([
      expect.objectContaining({ key: "receiptList" }),
      expect.objectContaining({ key: "putawayTasks" }),
    ]);
  });
});
