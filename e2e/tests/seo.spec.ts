import { ADMIN_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

test("the SEO list shows implemented and planned pages with their routes", async ({ page }) => {
  await page.goto("/admin/seo");
  const homeRow = page.getByRole("row", { name: /Homepage/ });
  await expect(homeRow).toBeVisible();
  await expect(homeRow).toContainText("/");
  await expect(page.getByRole("row", { name: /About/ })).toContainText("Planned");
});

test("a planned page has an editor but says it is not public yet", async ({ page }) => {
  await page.goto("/admin/seo/about");
  await expect(page.getByRole("heading", { name: "SEO: About" })).toBeVisible();
  await expect(page.getByText(/planned/i).first()).toBeVisible();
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
