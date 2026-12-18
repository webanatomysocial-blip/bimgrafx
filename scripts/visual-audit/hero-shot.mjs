#!/usr/bin/env node
// Settled hero screenshot after the load animation (6 s). node scripts/visual-audit/hero-shot.mjs --site reference|local --out <file.png>
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const out = resolve(args.out ?? "hero-settled.png");
mkdirSync(dirname(out), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(6000);
const shade = await page.evaluate(() => {
  const el = document.querySelector('.framer-fgjcok-container, span[class*="uJaUHG_shade"]');
  if (!el) return null;
  const kids = Array.from(el.querySelectorAll("*")).slice(0, 3).map((k) => k.tagName + " bg=" + getComputedStyle(k).backgroundColor + " op=" + getComputedStyle(k).opacity);
  return { self: getComputedStyle(el).backgroundColor + " op=" + getComputedStyle(el).opacity, kids };
});
console.log(JSON.stringify(shade));
await page.screenshot({ path: out });
await browser.close();
