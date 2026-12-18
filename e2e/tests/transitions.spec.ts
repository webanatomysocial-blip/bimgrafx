import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const CURTAIN = "[data-page-transition]";

// A fresh load plays the homepage intro over the page. Wait for it to finish before clicking anything.
async function openHome(page: Page) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // The navbar-ready flag is set about 1.8 s into the hero intro. The lock is set only after hydration, so it can be missed.
  await page.waitForFunction(() => document.documentElement.hasAttribute("data-intro-done") && !document.documentElement.hasAttribute("data-intro-lock"));
}

// Adds a link to the probe route inside <main>, so it can be clicked like any site link.
async function addProbeLink(page: Page, extra: Record<string, string> = {}) {
  await openHome(page);
  await page.evaluate((attrs) => {
    const a = document.createElement("a");
    a.id = "probe-link";
    a.href = "/e2e-transition-probe";
    a.textContent = "Probe";
    // Fixed and on top: the header and the hero would otherwise cover a link at the top of <main>.
    a.style.cssText = "position:fixed;top:300px;left:40px;z-index:10000;background:#fff;color:#000;padding:8px;";
    for (const [k, v] of Object.entries(attrs)) a.setAttribute(k, v);
    document.body.append(a);
  }, extra);
}

// Records every value the curtain takes, so a test can assert the order: covering, revealing, idle.
async function recordPhases(page: Page) {
  await page.evaluate((selector) => {
    const curtain = document.querySelector(selector)!;
    const seen: string[] = [];
    (window as unknown as { __phases: string[] }).__phases = seen;
    new MutationObserver(() => seen.push(curtain.getAttribute("data-phase")!)).observe(curtain, { attributes: true, attributeFilter: ["data-phase"] });
  }, CURTAIN);
}

const phases = (page: Page) => page.evaluate(() => (window as unknown as { __phases: string[] }).__phases);

test("a click covers the page, shows the destination, then lifts the curtain", async ({ page, watch }) => {
  await addProbeLink(page);
  await recordPhases(page);
  await page.locator("#probe-link").click();

  await expect(page).toHaveURL(/\/e2e-transition-probe$/);
  await expect(page.getByRole("heading", { name: "Transition probe" })).toBeVisible();
  await expect(page.locator(CURTAIN)).toHaveAttribute("data-phase", "idle");
  // Covering comes before revealing, and the curtain never catches clicks once idle.
  const seen = await phases(page);
  expect(seen.indexOf("covering")).toBeGreaterThanOrEqual(0);
  expect(seen.indexOf("revealing")).toBeGreaterThan(seen.indexOf("covering"));
  await expect(page.locator(CURTAIN)).toHaveCSS("pointer-events", "none");
  expect(watch).toBeDefined();
});

test("modified clicks, new tabs, mail links and external links keep the browser's own behaviour", async ({ page, context }) => {
  await addProbeLink(page);
  await recordPhases(page);

  const newTab = context.waitForEvent("page", { timeout: 5000 });
  await page.locator("#probe-link").click({ modifiers: ["Shift"] });
  await (await newTab).close();
  await expect(page).toHaveURL(/\/$/);

  await page.evaluate(() => {
    const a = document.createElement("a");
    a.id = "external-link";
    a.href = "https://example.com/";
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "External";
    a.style.cssText = "position:fixed;top:340px;left:40px;z-index:10000;background:#fff;color:#000;padding:8px;";
    document.body.append(a);
    const m = document.createElement("a");
    m.id = "mail-link";
    m.href = "mailto:connect@example.com";
    m.textContent = "Mail";
    m.style.cssText = "position:fixed;top:380px;left:40px;z-index:10000;background:#fff;color:#000;padding:8px;";
    document.body.append(m);
  });
  const popup = page.waitForEvent("popup");
  await page.locator("#external-link").click();
  await (await popup).close();
  await page.locator("#mail-link").click();

  expect(await phases(page)).not.toContain("covering");
  await expect(page).toHaveURL(/\/$/);
});

test("a second click during the curtain does not start another navigation", async ({ page, watch }) => {
  await addProbeLink(page);
  await page.locator("#probe-link").dblclick();
  await expect(page.getByRole("heading", { name: "Transition probe" })).toBeVisible();
  await expect(page.locator(CURTAIN)).toHaveAttribute("data-phase", "idle");
  expect(watch).toBeDefined();
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("navigates without the curtain", async ({ page }) => {
    await addProbeLink(page);
    await recordPhases(page);
    await page.locator("#probe-link").click();
    await expect(page.getByRole("heading", { name: "Transition probe" })).toBeVisible();
    // Still a client navigation: the recorder on the same document survived, and no curtain was shown.
    expect(await phases(page)).not.toContain("covering");
  });
});

test("back returns to the page with no curtain left over", async ({ page }) => {
  await addProbeLink(page);
  await page.locator("#probe-link").click();
  await expect(page.getByRole("heading", { name: "Transition probe" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(CURTAIN)).toHaveAttribute("data-phase", "idle");
  await expect(page.locator(CURTAIN)).toHaveCSS("visibility", "hidden");
});

test("the menu marks the current page and shows unbuilt pages as text, not links", async ({ page }) => {
  await openHome(page);
  await page.getByRole("button", { name: "Menu" }).click();
  const primary = page.getByRole("navigation", { name: "Primary" });
  const home = primary.getByRole("link", { name: "Home" });
  await expect(home).toHaveAttribute("aria-current", "page");
  // "Who we are" and "Portfolio" have built pages, so they are links. "Careers" has no page yet, so it is text.
  await expect(primary.getByRole("link", { name: "Who we are" }).first()).toHaveAttribute("href", "/about");
  await expect(primary.getByRole("link", { name: "Portfolio" }).first()).toHaveAttribute("href", "/projects");
  await expect(primary.getByRole("link", { name: "Careers" })).toHaveCount(0);
  await expect(primary.getByText("Careers", { exact: true }).first()).toBeVisible();
});

test("a homepage button to a page that is not built is not a link", async ({ page }) => {
  await openHome(page);
  // "Start a Project" goes to /contact, which has a shell page now, so it is a link.
  await expect(page.getByRole("link", { name: /Start a Project/ })).toHaveAttribute("href", "/contact");
  // A footer item with no page yet ("Design & PMC") is plain text, not a link.
  await expect(page.locator("footer").getByRole("link", { name: "Design & PMC" })).toHaveCount(0);
  await expect(page.locator("footer").getByText("Design & PMC", { exact: true })).toBeVisible();
});
