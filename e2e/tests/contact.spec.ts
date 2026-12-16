import { expect, test } from "../support/fixtures";

// The Contact page is built but still noindex until it is approved (see navigation.spec.ts for the sitemap check).
test.describe("contact page", () => {
  test("shows the design and does not claim a message was sent", async ({ page, watch }) => {
    await page.goto("/contact");
    await expect(page.getByRole("heading", { level: 1, name: "Contact", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Business Development Contacts" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send Message" })).toBeDisabled();
    await expect(page.getByText("Online enquiries are not available yet.")).toBeVisible();
    await expect(page.getByText(/thank you|message (has been )?sent/i)).toHaveCount(0);
  });

  test("the first answer is open, and opening another closes it", async ({ page, watch }) => {
    await page.goto("/contact");
    const first = page.getByRole("button", { name: /What services does bimgrafX offer/ });
    const second = page.getByRole("button", { name: /What industries do you work with/ });
    await expect(first).toHaveAttribute("aria-expanded", "true");
    await second.click();
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await expect(first).toHaveAttribute("aria-expanded", "false");
  });

  test("loads its own images and never requests Framer", async ({ page, watch }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (/framer/i.test(request.url())) external.push(request.url());
    });
    await page.goto("/contact");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("does not overflow horizontally at this viewport", async ({ page, watch }, testInfo) => {
    await page.goto("/contact");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `contact overflows by ${overflow}px at ${testInfo.project.name}`).toBeLessThanOrEqual(1);
  });
});
