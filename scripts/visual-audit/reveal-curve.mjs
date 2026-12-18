#!/usr/bin/env node
// Delivery text reveal on the Project Delivery page: the title's block opacity, transform and document y per animation frame,
// while the page scrolls slowly through the row's entry zone.
//   node scripts/visual-audit/reveal-curve.mjs --site reference|local --out <file.json> [--row "Project Management"]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const out = resolve(args.out ?? "reveal-curve.json");
const row = args.row ?? "Project Management";
mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(SITES[site] + "/project-delivery", { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(2500);
const rowTop = await page.evaluate((t) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) if (n.textContent.trim() === t) return Math.round(n.parentElement.getBoundingClientRect().top + scrollY);
  return null;
}, row);
// Slow scroll through the entry zone (10 px every 50 ms) with a per-frame sampler in the page, so the start of the reveal and
// its progress are read against the scroll position, not against the wall clock.
await page.evaluate((t) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) if (n.textContent.trim() === t) { window.__rv = n.parentElement; break; }
  window.__frames = [];
  const tick = () => {
    const el = window.__rv;
    const block = el.closest("[class*='copy']") ?? el;
    window.__frames.push({ scrollY: Math.round(scrollY), y: Math.round(el.getBoundingClientRect().top + scrollY), opacity: Number(getComputedStyle(block).opacity), tf: getComputedStyle(block).transform.slice(0, 48), t: Math.round(performance.now()) });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, row);
for (let y = rowTop - 1100; y <= rowTop - 600; y += 10) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(50);
}
await page.waitForTimeout(2500);
const samples = await page.evaluate(() => window.__frames);
writeFileSync(out, JSON.stringify({ site, row, rowTop, samples }, null, 1));
console.log(`${site} ${row}: rowTop ${rowTop}, ${samples.length} frames -> ${out}`);
await browser.close();
