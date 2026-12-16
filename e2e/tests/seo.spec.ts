import { ADMIN_STATE, WEB_ORIGIN } from "../support/paths";
import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

test("the SEO list shows active and planned pages with their URLs", async ({ page }) => {
  await page.goto("/admin/seo");
  const homeRow = page.getByRole("row", { name: /Homepage/ });
  await expect(homeRow).toBeVisible();
  await expect(homeRow).toContainText("Active");
  await expect(homeRow.getByRole("link", { name: /Open Homepage/ })).toHaveAttribute("href", "/");
  // Careers has no Framer design yet, so it is planned and has no link. Insights is built (noindex until approved), so it is active.
  await expect(page.getByRole("row", { name: /Careers/ })).toContainText("Planned");
  await expect(page.getByRole("row", { name: /Careers/ }).getByRole("link", { name: /Open Careers/ })).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Insights/ })).toContainText("Active");
  await expect(page.getByRole("row", { name: /About us/ })).toContainText("Active");
  await expect(page.getByRole("row", { name: /About us/ }).getByRole("link", { name: /Open About us/ })).toHaveAttribute("href", "/about");
});

test("Sync pages re-reads the manifest and reports the result", async ({ page }) => {
  await page.goto("/admin/seo");
  await page.getByRole("button", { name: "Sync pages" }).click();
  await expect(page.getByText(/Pages synced: \d+ in the manifest/)).toBeVisible();
  await expect(page.getByRole("row", { name: /Homepage/ })).toBeVisible();
});

test("a planned page has an editor but says it is not public yet", async ({ page }) => {
  await page.goto("/admin/seo/careers");
  await expect(page.getByRole("heading", { name: "SEO: Careers" })).toBeVisible();
  await expect(page.getByText(/planned/i).first()).toBeVisible();
});

/** The <title> the public homepage renders right now (the request carries the same cookies as the page). */
async function renderedTitle(page: Page): Promise<string | null> {
  const html = await (await page.request.get(`${WEB_ORIGIN}/`)).text();
  return html.match(/<title>([^<]*)<\/title>/)?.[1] ?? null;
}

test("a saved homepage title shows in the rendered page, then the default comes back after reset", async ({ page }) => {
  const titleBefore = await renderedTitle(page);
  await page.goto("/admin/seo/home");
  const title = page.getByLabel("Meta title");
  const changed = `E2E Rendered ${Date.now().toString(36)}`;
  await title.fill(changed);
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("SEO settings saved")).toBeVisible();

  await expect.poll(() => renderedTitle(page), { timeout: 30_000 }).toBe(changed);

  await page.getByRole("button", { name: "Reset to defaults" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByText("Reset to the default SEO settings")).toBeVisible();
  await expect.poll(() => renderedTitle(page), { timeout: 30_000 }).toBe(titleBefore);
});

test("homepage SEO is saved, then reset to the defaults after confirmation", async ({ page }) => {
  await page.goto("/admin/seo/home");
  const title = page.getByLabel("Meta title");
  const original = await title.inputValue();
  const changed = `E2E SEO ${Date.now().toString(36)}`;

  await title.fill(changed);
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("SEO settings saved")).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Meta title")).toHaveValue(changed);

  await page.getByRole("button", { name: "Reset to defaults" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByText("Reset to the default SEO settings")).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Meta title")).toHaveValue(original);
});
