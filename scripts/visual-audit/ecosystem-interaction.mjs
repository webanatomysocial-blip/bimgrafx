#!/usr/bin/env node
// Ecosystem card interactions on reference and local: keyboard focus, touch tap, and rapid pointer enter/leave.
// Reports the panel (the white reveal) transform and opacity at fixed times after each input.
// node scripts/visual-audit/ecosystem-interaction.mjs --site reference|local
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const CARD_X = [40, 380, 720, 1060];
const LABELS = ["BIM & GrafX", "Design", "Academy", "Automation"];


// Panel state: a screenshot of the band the reveal covers last (card y 262 to 282). Dark photo ~80, white panel 255.
// Saved as PNG; brightness is computed by the caller (scripts/visual-audit/panel-band.py).
async function panelState(page, index, tag) {
  const box = await page.evaluate(([i, label, s]) => {
    let card;
    if (s === "local") card = document.querySelector(`[role="group"][aria-label="${label}"]`);
    else card = [...document.querySelectorAll("img")].filter((x) => { const r = x.getBoundingClientRect(); return r.width >= 300 && r.width <= 360 && r.top + scrollY > 1100 && r.top + scrollY < 1400; }).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[i];
    const r = card.getBoundingClientRect();
    return { x: r.left, y: r.top, width: r.width, height: r.height };
  }, [index, LABELS[index], site]);
  const outDir = process.env.PANEL_OUT ?? "/private/tmp/claude-501/s/780756726310/scratchpad/interaction";
  const { mkdirSync } = await import("node:fs");
  mkdirSync(outDir, { recursive: true });
  const file = `${outDir}/${site}-${tag}.png`;
  await page.screenshot({ path: file, clip: { x: box.x + 20, y: box.y + 262, width: 260, height: 20 } });
  return file;
}

const browser = await chromium.launch();

// 1. Keyboard: Tab to the first card (local has tabindex on the card; reference may not be focusable).
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(1500);
  const target = site === "local" ? '[role="group"][aria-label="BIM & GrafX"]' : null;
  if (target) {
    await page.locator(target).scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.locator(target).focus();
    await page.keyboard.press("Shift+Tab").catch(() => {});
    await page.keyboard.press("Tab");
    await page.waitForTimeout(100);
    const a = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    console.log(site, "keyboard: focused element", a);
    await page.waitForTimeout(800);
    console.log(site, "keyboard: panel band after 800 ms", await panelState(page, 0, "keyboard"));
  } else {
    // Reference: count focusable elements in the first card row, to record whether cards are focusable at all.
    const focusable = await page.evaluate(() => [...document.querySelectorAll("[tabindex], a, button")].filter((e) => e.getBoundingClientRect().top + scrollY > 1200 && e.getBoundingClientRect().top + scrollY < 1500).length);
    console.log(site, "keyboard: focusable items in the ecosystem row", focusable);
  }
  await page.close();
}

// 2. Touch: tap the card centre on a touch-enabled context, then tap outside.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true, isMobile: false, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(800);
  const box = site === "local"
    ? await page.locator('[role="group"][aria-label="Design"]').boundingBox()
    : await page.evaluate(() => { const img = [...document.querySelectorAll("img")].filter((x) => { const r = x.getBoundingClientRect(); return r.width >= 300 && r.width <= 360 && r.top + scrollY > 1100 && r.top + scrollY < 1400; }).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[1]; const r = img.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(900);
  console.log(site, "touch tap on Design: band after 900 ms", await panelState(page, 1, "touch-in"));
  await page.touchscreen.tap(20, 120);
  await page.waitForTimeout(900);
  console.log(site, "touch tap outside: band after 900 ms", await panelState(page, 1, "touch-out"));
  await ctx.close();
}

// 3. Rapid pointer: enter and leave four times at 60 ms intervals, then rest for one second.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(800);
  const box = site === "local"
    ? await page.locator('[role="group"][aria-label="Design"]').boundingBox()
    : await page.evaluate(() => { const img = [...document.querySelectorAll("img")].filter((x) => { const r = x.getBoundingClientRect(); return r.width >= 300 && r.width <= 360 && r.top + scrollY > 1100 && r.top + scrollY < 1400; }).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[1]; const r = img.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(5, 5);
  await page.waitForTimeout(600);
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(cx, cy, { steps: 1 });
    await page.waitForTimeout(60);
    await page.mouse.move(5, 5, { steps: 1 });
    await page.waitForTimeout(60);
  }
  await page.mouse.move(cx, cy, { steps: 1 });
  await page.waitForTimeout(1200);
  console.log(site, "rapid: hovering after flicks, 1.2 s:", await panelState(page, 1, "rapid-in"));
  await page.mouse.move(5, 5, { steps: 1 });
  await page.waitForTimeout(1000);
  console.log(site, "rapid: after leaving, 1 s:", await panelState(page, 1, "rapid-out"));
  await page.close();
}

await browser.close();
