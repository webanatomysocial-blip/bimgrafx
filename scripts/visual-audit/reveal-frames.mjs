#!/usr/bin/env node
// Screenshots of the featured reveal at fixed offsets from the moment its section reaches the top of the viewport.
// node scripts/visual-audit/reveal-frames.mjs --site reference|local --top <scrollY where the section top is 0> --out <dir>
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { SITES, ROUTES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site;
const top = Number(args.top);
const out = resolve(args.out);
mkdirSync(out, { recursive: true });
const offsets = [-200, 0, 250, 500, 750, 1000, 1250, 1500];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(SITES[site] + ROUTES.home[site], { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(8000);
for (const off of offsets) {
  await page.evaluate((y) => window.scrollTo(0, y), top + off);
  await page.waitForTimeout(1400);
  await page.screenshot({ path: resolve(out, `${site}-${String(off + 200).padStart(4, "0")}.png`) });
}
await browser.close();
console.log(`${site}: ${offsets.length} frames -> ${out}`);
