import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Needs the pagination records: run with BGX_E2E_PAGINATION=1 (see backend/tests/e2e/pagination-fixtures.ts).
// The default seed is unchanged, so the other listing specs keep their counts. The page size comes from the site settings,
// so the tests read the first page's size instead of assuming one.
test.skip(process.env.BGX_E2E_PAGINATION !== "1", "Load More needs the pagination fixtures (BGX_E2E_PAGINATION=1).");

const more = (page: Page) => page.getByRole("button", { name: /^Load more$/ });
const cards = (page: Page, prefix: string) => page.getByRole("heading", { level: 3, name: new RegExp(`^${prefix}`) });

// Clicks "Load more" until it is gone; returns how many clicks it took.
async function loadAll(page: Page, list: Locator) {
  let clicks = 0;
  while ((await more(page).count()) > 0) {
    const before = await list.count();
    await more(page).click();
    await expect(list).not.toHaveCount(before);
    clicks++;
  }
  return clicks;
}

test.describe("insights load more", () => {
  test("loads every published article once, in pages, and hides drafts and archived posts", async ({ page, watch }) => {
    await page.goto("/insights");
    const articles = cards(page, "Load test article");
    await expect(articles.first()).toBeVisible();
    await expect(articles.first()).toBeVisible();
    const first = await articles.count();
    expect(first, "the first page is shown before any click").toBeGreaterThan(0);
    expect(first).toBeLessThan(14);
    await loadAll(page, articles);
    await expect(articles).toHaveCount(14);
    expect(new Set(await articles.allTextContents()).size).toBe(14);
    await expect(page.getByText(/Load test (draft|archived)/)).toHaveCount(0);
  });

  test("shows a loading state while the next page is fetched", async ({ page, watch }) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    await page.route(/\/api\/blogs\?page=2/, async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto("/insights");
    const articles = cards(page, "Load test article");
    await expect(articles.first()).toBeVisible();
    const first = await articles.count();
    await more(page).click();
    await expect(page.getByRole("button", { name: "Loading…" })).toBeDisabled();
    release();
    await expect(articles).not.toHaveCount(first);
  });

  test("shows a retry message when a page cannot be loaded, and keeps the cards already shown", async ({ page, watch }) => {
    watch.allow(/\/api\/blogs\?page=2/, 500);
    await page.route(/\/api\/blogs\?page=2/, (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
    await page.goto("/insights");
    const articles = cards(page, "Load test article");
    await expect(articles.first()).toBeVisible();
    const first = await articles.count();
    await more(page).click();
    await expect(page.getByRole("alert").filter({ hasText: "Could not load more articles" })).toBeVisible();
    await expect(articles).toHaveCount(first);
    await expect(more(page)).toBeVisible();
  });
});

test.describe("projects load more", () => {
  test("keeps the country filter across pages and lists each filtered project once", async ({ page, request, watch }) => {
    // Synthetic projects only: the seed's own Testland projects are not part of the Load More list.
    const body = (await (await request.get("/api/projects?limit=100&country=Testland")).json()) as { data: { title: string }[] };
    const expected = body.data.filter((project) => project.title.startsWith("Load test project")).length;
    expect(expected).toBeGreaterThan(12);
    await page.goto("/projects?country=Testland");
    const projects = cards(page, "Load test project");
    await expect(projects.first()).toBeVisible();
    const first = await projects.count();
    expect(first).toBeLessThan(expected);
    await expect(more(page)).toHaveCount(1);
    const clicks = await loadAll(page, projects);
    await expect(projects).toHaveCount(expected);
    expect(new Set(await projects.allTextContents()).size).toBe(expected);
    await expect(page).toHaveURL(/country=Testland/);
    await expect(page.getByText(/Load test (draft|archived)/)).toHaveCount(0);
  });
});
