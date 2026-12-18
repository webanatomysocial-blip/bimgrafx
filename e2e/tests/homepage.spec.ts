import { expect, test } from "../support/fixtures";

// Synthetic projects and articles come from backend/tests/e2e/content-fixtures.ts (isolated bimgrafx_test database).
// Only test-project-one is featured and published; drafts and archived records must never appear on the homepage.
test.describe("homepage", () => {
  test("shows the intro, the client logos and the sections in reference order", async ({ page, watch }) => {
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Introduction" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Clients" }).locator("li").first()).toBeAttached();

    const order = await page.evaluate(() => Array.from(document.querySelectorAll("h2")).map((h) => h.textContent ?? ""));
    const expected = ["What We Do", "Why BimgrafX", "How We Work", "Our Leaders", "Common Questions", "Join Our Team", "Latest Articles"];
    const positions = expected.map((title) => order.indexOf(title));
    expect(positions.every((index) => index >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  test("the statistics count up to their final figures once they scroll into view", async ({ page, watch }) => {
    await page.goto("/");
    const projects = page.locator("li", { hasText: "Projects Completed" }).locator("span").filter({ hasText: /^\d+$/ }).first();
    await projects.scrollIntoViewIfNeeded();
    await expect(projects).toHaveText("300");
  });

  test("featured projects show only the featured, published project", async ({ page, watch }) => {
    await page.goto("/");
    const track = page.getByRole("list", { name: "Featured projects" });
    await expect(track.getByRole("link")).toHaveCount(1);
    await expect(track).toContainText("Test project one: a published project");
    await expect(track.getByRole("link")).toHaveAttribute("href", "/projects/test-project-one");
    await expect(page.getByText(/Test project two|Test project three|Test draft project|Test archived project/)).toHaveCount(0);
  });

  test("latest insights show published articles only, and View All goes to Insights", async ({ page, watch }) => {
    await page.goto("/");
    const blog = page.locator("section", { has: page.getByRole("heading", { name: "Latest Articles" }) });
    const cards = blog.locator('a[href^="/insights/"]');
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toContainText("Test article one: the first published post");
    await expect(cards.first()).toHaveAttribute("href", "/insights/test-article-one");
    await expect(blog.getByText(/Test draft|Test archived/)).toHaveCount(0);
    await expect(blog.getByRole("link", { name: /All articles/ })).toHaveAttribute("href", "/insights");
  });

  test("Why BimgrafX: the first card starts open, and hover, click or focus opens another card", async ({ page, watch }) => {
    await page.goto("/");
    const cards = page.locator("section", { has: page.getByRole("heading", { name: "Why BimgrafX" }) }).locator("ul > li");
    await expect(cards).toHaveCount(4);
    const trigger = (index: number) => cards.nth(index).getByRole("button");
    await expect(trigger(0)).toHaveAttribute("aria-expanded", "true");
    await trigger(1).click();
    await expect(trigger(1)).toHaveAttribute("aria-expanded", "true");
    await expect(trigger(0)).toHaveAttribute("aria-expanded", "false");
    await trigger(2).hover();
    await expect(trigger(2)).toHaveAttribute("aria-expanded", "true");
  });

  test("the events tabs filter the single event by status", async ({ page, watch }) => {
    await page.goto("/");
    const tabs = page.getByRole("tablist", { name: "Filter events" });
    await tabs.getByRole("tab", { name: "Upcoming" }).click();
    await expect(page.getByRole("status")).toContainText("No upcoming events are scheduled.");
    await tabs.getByRole("tab", { name: "Past" }).click();
    await expect(page.getByRole("tabpanel").getByRole("heading", { level: 3 })).toHaveCount(1);
  });

  test("the first FAQ is open and a second question opens without closing the first", async ({ page, watch }) => {
    await page.goto("/");
    const questions = page.locator("h3 > button[aria-expanded]");
    await expect(questions.first()).toHaveAttribute("aria-expanded", "true");
    await questions.nth(1).click();
    await expect(questions.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(questions.first()).toHaveAttribute("aria-expanded", "true");
  });

  test("the page has no horizontal overflow and no permanent pin spacers", async ({ page, watch }) => {
    await page.goto("/");
    for (let y = 0; y <= 20000; y += 1200) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
  });
});

test.describe("homepage with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the statistics show their final values at once, with no count-up", async ({ page, watch }) => {
    await page.goto("/");
    const stats = page.getByRole("list").filter({ has: page.getByText("Projects Completed") });
    await expect(stats).toContainText("300");
    await expect(stats).toContainText("110");
    await expect(stats).toContainText("16");
    // The clients figure is the provisional homepage count (80+), shown from the same value as the hero.
    await expect(stats.locator("li").first()).toContainText("80");
  });
});
