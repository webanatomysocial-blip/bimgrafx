import { expect, test } from "../support/fixtures";

// Project Delivery is built from static content and stays noindex until it is approved (see navigation.spec.ts).
test.describe("project delivery page", () => {
  test("shows the hero, delivery rows and engagement options", async ({ page, watch }) => {
    await page.goto("/project-delivery");
    await expect(page.getByRole("heading", { level: 1, name: "Project Delivery", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Project Management", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "BIM Management", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "How to engage us", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Virtual Studio", exact: true })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: /Get in Touch/ })).toHaveAttribute("href", "/contact");
  });

  test("loads its own images and never requests Framer", async ({ page, watch }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (/framer(usercontent)?\.(com|website)/i.test(request.url())) external.push(request.url());
    });
    await page.goto("/project-delivery");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("does not overflow horizontally", async ({ page, watch }, testInfo) => {
    await page.goto("/project-delivery");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `project delivery overflows by ${overflow}px at ${testInfo.project.name}`).toBeLessThanOrEqual(1);
  });

  test("does not overflow horizontally at the reference widths", async ({ page, watch }) => {
    for (const width of [1920, 1440, 1280, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/project-delivery");
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `/project-delivery overflows by ${overflow}px at ${width}px`).toBeLessThanOrEqual(1);
    }
  });

  test("is noindex until approved", async ({ page }) => {
    await page.goto("/project-delivery");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});
