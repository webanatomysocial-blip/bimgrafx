import { expect, test } from "../support/fixtures";

// The Events page is built from static content. It stays noindex until it is approved (see navigation.spec.ts).
test.describe("events page", () => {
  test("shows the approved event and no unapproved link", async ({ page, watch }) => {
    await page.goto("/events");
    await expect(page.getByRole("heading", { level: 1, name: "Events", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "AIA Florida Event 2026!" })).toBeVisible();
    await expect(page.getByText("Read More »")).toBeVisible();
    await expect(page.getByRole("link", { name: /Read More/ })).toHaveCount(0);
  });

  test("loads its own images and never requests Framer", async ({ page, watch }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (/framer/i.test(request.url())) external.push(request.url());
    });
    await page.goto("/events");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("does not overflow horizontally", async ({ page, watch }, testInfo) => {
    await page.goto("/events");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `events overflows by ${overflow}px at ${testInfo.project.name}`).toBeLessThanOrEqual(1);
  });
});
