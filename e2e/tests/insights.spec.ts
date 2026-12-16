import { expect, test } from "../support/fixtures";

// Synthetic articles are seeded by backend/tests/e2e/content-fixtures.ts. Drafts and archived posts must never appear.
test.describe("insights listing and article pages", () => {
  test("lists published articles newest first, and keeps drafts and archived posts private", async ({ page, watch }) => {
    await page.goto("/insights");
    const titles = page.getByRole("region", { name: "Articles", exact: true }).getByRole("heading", { level: 3 });
    await expect(titles).toHaveCount(4);
    await expect(titles.nth(0)).toHaveText("Test article one: the first published post");
    await expect(titles.nth(3)).toHaveText("Test article four: the fourth published post");
    await expect(page.getByText("Dec 10, 2026")).toBeVisible();
    await expect(page.getByText(/Test draft|Test archived/)).toHaveCount(0);
  });

  test("an article shows its title, date, category, tags and related articles", async ({ page, watch }) => {
    await page.goto("/insights/test-article-one");
    await expect(page.getByRole("heading", { level: 1, name: "Test article one: the first published post" })).toBeVisible();
    await expect(page.getByText("Dec 10, 2026")).toBeVisible();
    await expect(page.getByText("6 min read")).toBeVisible();
    await expect(page.getByRole("region", { name: "Article", exact: true }).getByText("Design", { exact: true })).toBeVisible();
    await expect(page.getByText("BIM, Coordination")).toBeVisible();
    await expect(page.getByText("First heading")).toBeVisible();
    const related = page.getByRole("region", { name: "More articles" }).getByRole("heading", { level: 3 });
    await expect(related).toHaveCount(3);
    await expect(related.filter({ hasText: "Test article one" })).toHaveCount(0);
  });

  test("unknown, draft and archived slugs return 404", async ({ request }) => {
    for (const slug of ["no-such-article", "test-article-draft", "test-article-archived"]) {
      const response = await request.get(`/insights/${slug}`);
      expect(response.status(), slug).toBe(404);
    }
  });

  test("the listing and article pages are noindex until approved, and never request Framer", async ({ page, request, watch }) => {
    const external: string[] = [];
    page.on("request", (req) => {
      if (/framer/i.test(req.url())) external.push(req.url());
    });
    const listing = await request.get("/insights");
    expect(await listing.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);
    const article = await request.get("/insights/test-article-two");
    expect(await article.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);
    await page.goto("/insights/test-article-two");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });
});
