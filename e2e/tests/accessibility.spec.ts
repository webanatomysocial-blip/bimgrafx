import AxeBuilder from "@axe-core/playwright";
import { ADMIN_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

// Every admin page the navigation spec covers, plus the two forms.
const ROUTES = [
  "/admin",
  "/admin/blogs",
  "/admin/blogs/new",
  "/admin/portfolio",
  "/admin/portfolio/new",
  "/admin/media",
  "/admin/categories",
  "/admin/tags",
  "/admin/services",
  "/admin/users",
  "/admin/activity",
  "/admin/settings",
  "/admin/profile",
];

test("admin pages have no serious or critical WCAG 2.1 AA violations", async ({ page }) => {
  test.setTimeout(180_000);
  const failures: string[] = [];
  for (const path of ROUTES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    for (const v of results.violations) {
      if (v.impact !== "serious" && v.impact !== "critical") continue;
      const target = v.nodes[0]?.target.join(" ") ?? "";
      failures.push(`${path} [${v.impact}] ${v.id} (${v.nodes.length} node${v.nodes.length === 1 ? "" : "s"}): ${v.help}. First: ${target}`);
    }
  }
  expect(failures, failures.join("\n")).toEqual([]);
});

test("the unsaved-changes dialog is announced, scans clean, and closes with Escape", async ({ page }) => {
  await page.goto("/admin/blogs/new");
  await page.locator("#blog-title").fill(`A11y ${Date.now().toString(36)}`);
  await page.getByRole("link", { name: "Tags", exact: true }).first().click();
  const dialog = page.getByRole("alertdialog", { name: "Leave without saving?" });
  await expect(dialog).toBeVisible();
  const results = await new AxeBuilder({ page }).include('[role="alertdialog"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const detail = serious.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} :: ${n.failureSummary?.replace(/\s+/g, " ")}`));
  expect(detail, detail.join("\n")).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/admin\/blogs\/new$/);
});
