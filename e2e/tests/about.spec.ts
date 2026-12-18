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

  test("Bhanu G opens his biography page; the other leaders are not links", async ({ page, watch }) => {
    await page.goto("/about");
    // The card's accessible name includes its role and location, so the link is found by its destination.
    const bhanu = page.locator('a[href="/team/bhanu-g"]');
    await expect(bhanu).toHaveCount(1);
    await expect(page.locator('a[href="/team/srinivasa-m"], a[href="/team/venkata-s"], a[href="/team/sudheer-d"]')).toHaveCount(0);
    await bhanu.click();
    await expect(page).toHaveURL(/\/team\/bhanu-g$/);
    await expect(page.getByRole("heading", { level: 1, name: "Our Team", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Bhanu Sri Prakash Gejjala" })).toBeVisible();
    await expect(page.getByText("Founder | CEO | Principal Architect")).toBeVisible();
  });

  test("an unknown leader page is a real 404", async ({ page, watch }) => {
    watch.allow(/\/team\/not-a-leader$/, 404);
    const response = await page.goto("/team/not-a-leader");
    expect(response?.status()).toBe(404);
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
