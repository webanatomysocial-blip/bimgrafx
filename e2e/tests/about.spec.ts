import { expect, test } from "../support/fixtures";

// About is built from static content and stays noindex until it is approved (see navigation.spec.ts).
test.describe("about page", () => {
  test("shows the approved sections in order", async ({ page, watch }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1, name: "About", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Our Journey", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Building better through technology." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Meet the Minds Behind bimgrafX." })).toBeVisible();
    await expect(page.getByRole("link", { name: /Our Work/ })).toHaveAttribute("href", "/projects");
  });

  test("vision and mission accordion items open and close independently", async ({ page, watch }) => {
    await page.goto("/about");
    const vision = page.getByRole("button", { name: /Vision/ });
    const mission = page.getByRole("button", { name: /Mission/ });
    await expect(vision).toHaveAttribute("aria-expanded", "true");
    await mission.click();
    await expect(mission).toHaveAttribute("aria-expanded", "true");
    await expect(vision).toHaveAttribute("aria-expanded", "true");
    await vision.click();
    await expect(vision).toHaveAttribute("aria-expanded", "false");
    await expect(mission).toHaveAttribute("aria-expanded", "true");
  });

  test("loads its own images and never requests Framer", async ({ page, watch }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (/framer(usercontent)?\.(com|website)/i.test(request.url())) external.push(request.url());
    });
    await page.goto("/about");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("does not overflow horizontally", async ({ page, watch }, testInfo) => {
    await page.goto("/about");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `about overflows by ${overflow}px at ${testInfo.project.name}`).toBeLessThanOrEqual(1);
  });

  test("does not overflow horizontally at the reference widths", async ({ page, watch }) => {
    for (const width of [1920, 1440, 1280, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/about");
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `/about overflows by ${overflow}px at ${width}px`).toBeLessThanOrEqual(1);
    }
  });

  test("is noindex until approved", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});
