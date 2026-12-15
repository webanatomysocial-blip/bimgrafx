import { ADMIN_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

const PAGES = ["/admin", "/admin/blogs", "/admin/portfolio", "/admin/media", "/admin/categories", "/admin/settings"];

test("pages fit the viewport without horizontal overflow", async ({ page }, testInfo) => {
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${path} overflows by ${overflow}px at ${testInfo.project.name}`).toBeLessThanOrEqual(1);
  }
});

test("mobile navigation opens and reaches a page", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Only the mobile project has a collapsed navigation.");
  await page.goto("/admin");
  await page.getByRole("button", { name: /toggle sidebar/i }).click();
  await page.getByRole("link", { name: "Blogs", exact: true }).first().click();
  await expect(page).toHaveURL(/\/admin\/blogs$/);
});
