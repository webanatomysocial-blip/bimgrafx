import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const CURTAIN = "[data-page-transition]";

// A fresh load plays the homepage intro. Wait for it to finish before any click.
async function openHome(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // The navbar-ready flag is set about 1.8 s into the hero intro. The lock is set only after hydration, so it can be missed.
  await page.waitForFunction(() => document.documentElement.hasAttribute("data-intro-done") && !document.documentElement.hasAttribute("data-intro-lock"));
}

// Records each curtain phase, so a test can check the order: covering, revealing, idle.
async function recordPhases(page: Page) {
  await page.evaluate((selector) => {
    const curtain = document.querySelector(selector)!;
    const seen: string[] = [];
    (window as unknown as { __phases: string[] }).__phases = seen;
    new MutationObserver(() => seen.push(curtain.getAttribute("data-phase")!)).observe(curtain, { attributes: true, attributeFilter: ["data-phase"] });
  }, CURTAIN);
}
const phases = (page: Page) => page.evaluate(() => (window as unknown as { __phases: string[] }).__phases);

async function expectCurtainIdle(page: Page) {
  await expect(page.locator(CURTAIN)).toHaveAttribute("data-phase", "idle");
  expect(await page.locator(CURTAIN).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
}

test.describe("navigation between built pages", () => {
  test("header menu to About us covers, changes route and lifts the curtain", async ({ page, watch }) => {
    await openHome(page);
    await recordPhases(page);
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: "Who we are" }).first().click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("heading", { level: 1, name: "About", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "About us" }).last()).toHaveAttribute("aria-current", "page");
    await expectCurtainIdle(page);
    expect(await phases(page)).toEqual(["covering", "revealing", "idle"]);
  });

  test("footer About us navigates to the About page", async ({ page, watch }) => {
    await openHome(page);
    await page.locator("footer").getByRole("link", { name: "About us" }).scrollIntoViewIfNeeded();
    await page.locator("footer").getByRole("link", { name: "About us" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("heading", { level: 1, name: "About", exact: true })).toBeVisible();
    await expectCurtainIdle(page);
  });

  test("the homepage CTA navigates to the Contact page", async ({ page, watch }) => {
    await openHome(page);
    await page.getByRole("link", { name: "Start a Project" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
    await expectCurtainIdle(page);
  });

  test("back and forward return to the page and do not replay the homepage intro", async ({ page, watch }) => {
    await openHome(page);
    await page.getByRole("link", { name: "Start a Project" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    // Record any intro lock set from here on. A replayed intro would set data-intro-lock.
    await page.evaluate(() => {
      const seen: number[] = [];
      (window as unknown as { __lockSeen: number[] }).__lockSeen = seen;
      new MutationObserver(() => {
        if (document.documentElement.hasAttribute("data-intro-lock")) seen.push(1);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro-lock"] });
    });
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: "Start a Project" })).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
    await expectCurtainIdle(page);
    expect(await page.evaluate(() => (window as unknown as { __lockSeen: number[] }).__lockSeen)).toEqual([]);
  });

  test("the logo returns to Home without replaying the intro", async ({ page, watch }) => {
    await openHome(page);
    await page.getByRole("link", { name: "Start a Project" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await page.evaluate(() => {
      const seen: number[] = [];
      (window as unknown as { __lockSeen: number[] }).__lockSeen = seen;
      new MutationObserver(() => {
        if (document.documentElement.hasAttribute("data-intro-lock")) seen.push(1);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro-lock"] });
    });
    await page.locator("header a[href='/']").first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: "Start a Project" })).toBeVisible();
    await expectCurtainIdle(page);
    expect(await page.evaluate(() => (window as unknown as { __lockSeen: number[] }).__lockSeen)).toEqual([]);
  });

  test("a slow destination keeps the curtain until the page arrives, then lifts it", async ({ page, watch }) => {
    await openHome(page);
    // Delay only the client-side payload for /contact. The curtain must stay covered until it arrives.
    await page.route((url) => url.pathname === "/contact", async (route) => {
      if (route.request().headers()["rsc"]) await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await recordPhases(page);
    await page.getByRole("link", { name: "Start a Project" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible({ timeout: 10_000 });
    await expectCurtainIdle(page);
    expect(await phases(page)).toEqual(["covering", "revealing", "idle"]);
  });

  test("scroll position is restored on back", async ({ page, watch }) => {
    await openHome(page);
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => window.scrollY);
    await page.getByRole("link", { name: "Start a Project" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(500);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThanOrEqual(2);
  });
});

test.describe("hover and focus states", () => {
  test("the footer link underlines on hover without a roll", async ({ page, watch }) => {
    await openHome(page);
    const link = page.locator("footer").getByRole("link", { name: "About us" });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveCSS("text-decoration-line", "none");
    await link.hover();
    await expect(link).toHaveCSS("text-decoration-line", "underline");
  });

  test("the CTA label rolls up and the arrow rolls down on hover, and both reverse on leave", async ({ page, watch }) => {
    await openHome(page);
    const link = page.getByRole("link", { name: "Start a Project" });
    // Split CTA: the label track rolls up by one box and gap (56px), the arrow track rolls down by the same amount.
    const label = link.locator('[class*="track"]').first();
    const arrow = link.locator('[class*="arrowTrack"]').first();
    const up = "matrix(1, 0, 0, 1, 0, -56)";
    const rest = "matrix(1, 0, 0, 1, 0, 0)";
    await expect(label).toHaveCSS("transform", "none");
    await expect(arrow).toHaveCSS("transform", up);
    await link.hover();
    await expect(label).toHaveCSS("transform", up);
    await expect(arrow).toHaveCSS("transform", rest);
    await page.mouse.move(1, 1);
    await expect(label).toHaveCSS("transform", "none");
    await expect(arrow).toHaveCSS("transform", up);
  });

  test("the boxed plus turns on hover and returns on leave", async ({ page, watch }) => {
    await openHome(page);
    const toggle = page.getByRole("button", { name: "Menu" });
    // The SVG turns (the square is a CSS border and does not move).
    const plus = toggle.locator("svg");
    await expect(plus).toHaveCSS("transform", "none");
    await toggle.hover();
    await expect.poll(() => plus.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
    await page.mouse.move(1, 1);
    await expect(plus).toHaveCSS("transform", "none");
  });

  test("the CTA can be reached and shows its roll with the keyboard", async ({ page, watch }) => {
    await openHome(page);
    const link = page.getByRole("link", { name: "Start a Project" });
    for (let i = 0; i < 150; i += 1) {
      await page.keyboard.press("Tab");
      if (await link.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(link).toBeFocused();
    await expect(link).toHaveAttribute("href", "/contact");
    // Keyboard focus plays the same roll as hover.
    await expect(link.locator('[class*="track"]').first()).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -56)");
  });
});

test.describe("tablet and mobile transitions", () => {
  test.use({ viewport: { width: 834, height: 1112 } });
  test("tablet: the menu opens and the About page is reached with the curtain", async ({ page, watch }) => {
    await openHome(page);
    await recordPhases(page);
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: "Who we are" }).first().click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("heading", { level: 1, name: "About", exact: true })).toBeVisible();
    await expectCurtainIdle(page);
    expect(await phases(page)).toEqual(["covering", "revealing", "idle"]);
  });
});

test.describe("mobile transitions", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("mobile: the CTA reaches the Contact page and the curtain lifts", async ({ page, watch }) => {
    await openHome(page);
    await recordPhases(page);
    await page.getByRole("link", { name: "Start a Project" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
    await expectCurtainIdle(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test.describe("noindex and sitemap for pages under development", () => {
  test("About, Project Delivery, Contact and Events are noindex and are not listed in the sitemap", async ({ request, page, watch }) => {
    for (const path of ["/about", "/project-delivery", "/contact", "/events"]) {
      const response = await request.get(path);
      expect(response.ok()).toBeTruthy();
      expect(await response.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);
    }
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const xml = await sitemap.text();
    expect(xml).not.toMatch(/\/about<\/loc>|\/project-delivery<\/loc>|\/contact<\/loc>|\/events<\/loc>/);
  });
});
