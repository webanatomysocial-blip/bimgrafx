import { ADMIN_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

test("site name changes are saved and restored", async ({ page }) => {
  await page.goto("/admin/settings");
  const siteName = page.getByLabel("Site name");
  const original = await siteName.inputValue();
  const changed = `E2E Site ${Date.now().toString(36)}`;

  await siteName.fill(changed);
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText(/saved/i).first()).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Site name")).toHaveValue(changed);

  // Put the original value back so the test database is left as it was seeded.
  await page.getByLabel("Site name").fill(original);
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText(/saved/i).first()).toBeVisible();
});

test("profile page shows the signed-in account", async ({ page }) => {
  await page.goto("/admin/profile");
  await expect(page.getByLabel("Name")).toHaveValue("E2E Admin");
});
