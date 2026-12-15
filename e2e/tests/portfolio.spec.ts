import type { Locator, Page } from "@playwright/test";
import { ADMIN_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";
import { uploadImage } from "../support/api";

test.use({ storageState: ADMIN_STATE });

const suffix = Date.now().toString(36);
const categoryName = `E2E category ${suffix}`;
const galleryTitle = `E2E gallery project ${suffix}`;
const orderFirst = `E2E order first ${suffix}`;
const orderSecond = `E2E order second ${suffix}`;
const galleryFile = `e2e-gallery-${suffix}.png`;

async function publishNewProject(page: Page, title: string) {
  await page.goto("/admin/portfolio/new");
  await page.getByLabel("Project title").fill(title);
  await page.getByLabel("Summary").fill(`Summary for ${title}.`);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByText("Published", { exact: true }).first()).toBeVisible();
}

test("create a portfolio category", async ({ page }) => {
  await page.goto("/admin/categories");
  await page.getByRole("tab", { name: "Portfolio categories" }).click();
  await page.getByRole("tabpanel", { name: "Portfolio categories" }).getByRole("button", { name: /^Add / }).click();
  await page.getByLabel("Name", { exact: true }).fill(categoryName);
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("cell", { name: categoryName, exact: true })).toBeVisible();
});

test("a project with a category and a gallery image saves and reloads", async ({ page }) => {
  await uploadImage(page, "portfolio", galleryFile);

  await page.goto("/admin/portfolio/new");
  await page.getByLabel("Project title").fill(galleryTitle);
  await page.getByLabel("Summary").fill("Gallery test project.");
  await page.getByRole("combobox", { name: "Category" }).click();
  await page.getByRole("option", { name: categoryName }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/portfolio\/\d+\/edit$/);

  await page.getByRole("button", { name: "Add image" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a gallery image" });
  await dialog.getByLabel("Search images").fill(galleryFile);
  await dialog.locator("button", { hasText: galleryFile }).first().click();
  await expect(page.getByRole("button", { name: "Remove image 1" })).toBeVisible();

  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove image 1" })).toBeVisible();
});

test("portfolio list order can be changed inline and survives a reload", async ({ page }) => {
  await publishNewProject(page, orderFirst);
  await publishNewProject(page, orderSecond);

  await page.goto("/admin/portfolio");
  const rows = page.locator("tbody tr");
  // Wait for the list to load before reading positions.
  await expect(rows.filter({ hasText: orderFirst })).toHaveCount(1);
  await expect(rows.filter({ hasText: orderSecond })).toHaveCount(1);
  const indexOf = (title: string) => rows.evaluateAll((items, t) => items.findIndex((r) => r.textContent?.includes(t) ?? false), title);
  const moveUp = (title: string): Locator => rows.filter({ hasText: title }).getByRole("button", { name: `Move ${title} up` });

  // The second project was created last, so it starts below the first one. Move it up until it is above.
  for (let guard = 0; guard < 20; guard++) {
    const first = await indexOf(orderFirst);
    const second = await indexOf(orderSecond);
    expect(first, "first project is on this page").toBeGreaterThanOrEqual(0);
    expect(second, "second project is on this page").toBeGreaterThanOrEqual(0);
    if (second < first) break;
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "PATCH" && r.url().includes("/api/admin/projects/order") && r.ok()),
      moveUp(orderSecond).click(),
    ]);
    await expect.poll(() => indexOf(orderSecond)).toBe(second - 1);
  }

  await page.reload();
  await expect(rows.first()).toBeVisible();
  expect(await indexOf(orderSecond)).toBeLessThan(await indexOf(orderFirst));
});
