import { expect, type Page } from "@playwright/test";

/** Signs in through the real login form. */
export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/?$/);
}

export function adminPassword(): string {
  const value = process.env.E2E_ADMIN_PASSWORD;
  if (!value) throw new Error("E2E_ADMIN_PASSWORD is not set. Run the suite through npm run test:e2e.");
  return value;
}

export function editorPassword(): string {
  const value = process.env.E2E_EDITOR_PASSWORD;
  if (!value) throw new Error("E2E_EDITOR_PASSWORD is not set. Run the suite through npm run test:e2e.");
  return value;
}
