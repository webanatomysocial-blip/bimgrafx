import type { Locator, Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

// Insights and Projects listings and their detail pages. The checks are about the viewport, not fixed column counts,
// so the same test runs on the desktop, tablet and mobile projects. Load More, its loading and error states and
// duplicate prevention are in load-more.spec.ts, which also runs on tablet and mobile.

// Project tiles are links to /projects/[slug] (ProjectCard), unlike insight cards, which are articles.
const projectCards = (page: Page) => page.locator('a[href^="/projects/"]').filter({ has: page.getByRole("heading", { level: 3 }) });

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "the page scrolls sideways").toBeLessThanOrEqual(0);
}

async function expectInViewport(page: Page, locator: Locator, label: string) {
  const box = await locator.boundingBox();
  const width = page.viewportSize()!.width;
  expect(box, `${label} has a box`).not.toBeNull();
  expect(box!.x, `${label} starts inside the viewport`).toBeGreaterThanOrEqual(-0.5);
  expect(box!.x + box!.width, `${label} ends inside the viewport`).toBeLessThanOrEqual(width + 0.5);
}

// Each card's photo sits inside the card, and fills its width (no gap at the sides).
async function expectPhotosInsideCards(cards: Locator) {
  const count = Math.min(await cards.count(), 8);
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const photo = card.locator("img").first();
    if ((await photo.count()) === 0) continue;
    const [cardBox, photoBox] = await Promise.all([card.boundingBox(), photo.boundingBox()]);
    expect(photoBox!.x).toBeGreaterThanOrEqual(cardBox!.x - 0.5);
    expect(photoBox!.x + photoBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width + 0.5);
    expect(photoBox!.height).toBeGreaterThan(0);
    expect(Math.abs(photoBox!.width - cardBox!.width)).toBeLessThanOrEqual(2);
  }
}

test.describe("insights listing at this width", () => {
  test("cards and photos fit the viewport and the page does not scroll sideways", async ({ page, watch }) => {
    await page.goto("/insights");
    const cards = page.locator("article").filter({ has: page.getByRole("heading", { level: 3 }) });
    await expect(cards.first()).toBeVisible();
    await expectNoSidewaysScroll(page);
    const count = Math.min(await cards.count(), 8);
    for (let i = 0; i < count; i++) await expectInViewport(page, cards.nth(i), `insight card ${i + 1}`);
    await expectPhotosInsideCards(cards);
  });

  test("a card opens its article, which fits the viewport", async ({ page, watch }) => {
    await page.goto("/insights");
    const card = page.locator("article").filter({ has: page.getByRole("heading", { level: 3 }) }).first();
    const title = (await card.getByRole("heading", { level: 3 }).textContent())!.trim();
    await card.click();
    await expect(page).toHaveURL(/\/insights\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
});

test.describe("projects listing at this width", () => {
  test("filters sit beside or above the results without overlap, and cards fit the viewport", async ({ page, watch }) => {
    await page.goto("/projects");
    const cards = projectCards(page);
    await expect(cards.first()).toBeVisible();
    await expectNoSidewaysScroll(page);
    const form = page.getByRole("form", { name: "Filter Projects" });
    const results = cards.first();
    const [formBox, cardBox] = await Promise.all([form.boundingBox(), results.boundingBox()]);
    const separated =
      formBox!.y + formBox!.height <= cardBox!.y + 0.5 || formBox!.x + formBox!.width <= cardBox!.x + 0.5 || cardBox!.x + cardBox!.width <= formBox!.x + 0.5;
    expect(separated, "the filter panel overlaps the first project card").toBe(true);
    const count = Math.min(await cards.count(), 8);
    for (let i = 0; i < count; i++) await expectInViewport(page, cards.nth(i), `project card ${i + 1}`);
    await expectPhotosInsideCards(cards);
  });

  test("a card opens its project, which fits the viewport", async ({ page, watch }) => {
    await page.goto("/projects");
    const card = projectCards(page).first();
    const title = (await card.getByRole("heading", { level: 3 }).textContent())!.trim();
    await card.click();
    await expect(page).toHaveURL(/\/projects\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expectNoSidewaysScroll(page);
  });

  test("applying a region filter shows the first page of that region, and Clear All returns to the full first page", async ({ page, request, watch }) => {
    await page.goto("/projects");
    const cards = projectCards(page);
    await expect(cards.first()).toBeVisible();
    const unfiltered = await cards.count();

    await page.getByRole("radio", { name: "Testland" }).check();
    await page.getByRole("button", { name: "Apply Filters" }).click();
    await expect(page).toHaveURL(/country=Testland/);
    await expect(cards.first()).toBeVisible();
    const filteredTotal = (await (await request.get("/api/projects?limit=100&country=Testland")).json()) as { data: unknown[] };
    const filtered = await cards.count();
    expect(filtered).toBeLessThanOrEqual(filteredTotal.data.length);
    expect(filtered, "the filter starts again at page one").toBeGreaterThan(0);
    await expectNoSidewaysScroll(page);

    await page.getByRole("link", { name: "Clear All" }).click();
    await expect(page).not.toHaveURL(/country=/);
    await expect(cards.first()).toBeVisible();
    await expect(cards).toHaveCount(unfiltered);
    await expect(page.getByRole("radio", { name: "Testland" })).not.toBeChecked();
  });
});
