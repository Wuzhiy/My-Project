import { expect, test } from "@playwright/test";

test("login to inventory workbench and see five top-level modules for admin", async ({
  page,
}) => {
  await page.goto("/login");

  await page.getByRole("button", { name: "系统管理员 陈晓岚 · 全球仓网" }).click();
  await page.getByRole("button", { name: "进入系统" }).click();

  await expect(
    page.getByRole("heading", { name: "当前库存" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /商品管理/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /库存管理/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /入库管理/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /库内作业/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /基础设置/ })).toBeVisible();
});
