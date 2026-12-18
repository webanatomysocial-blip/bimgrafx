#!/usr/bin/env node
// Hero text positions by width on a page: the title's top and height, the intro's top and the CTA's top.
//   node scripts/visual-audit/hero-bands.mjs --site reference|local --path /project-delivery --out <file.json>
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const path = args.path ?? "/project-delivery";
const out = resolve(args.out ?? "hero-bands.json");
mkdirSync(dirname(out), { recursive: true });
const WIDTHS = [320, 390, 429, 430, 500, 599, 600, 700, 768, 769, 820, 900, 1024, 1100, 1199, 1200, 1440];

const browser = await chromium.launch();
const result = {};
for (const w of WIDTHS) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  await page.goto(SITES[site] + path, { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(1800);
  result[w] = await page.evaluate(() => {
    const top = (e) => (e ? Math.round(e.getBoundingClientRect().top + scrollY) : null);
    const h1 = document.querySelector("h1");
    const intro = h1?.parentElement?.querySelector("p") ?? null;
    const cta = [...document.querySelectorAll("a")].find((a) => /our work|get in touch/i.test(a.textContent) && a.getBoundingClientRect().top < 900 && a.getBoundingClientRect().height > 40);
    return { h1Top: top(h1), h1Height: h1 ? Math.round(h1.getBoundingClientRect().height) : null, introTop: top(intro), ctaTop: top(cta) };
  });
  await page.close();
}
writeFileSync(out, JSON.stringify({ site, path, result }, null, 1));
console.log(`${site} ${path}: ${WIDTHS.length} widths -> ${out}`);
await browser.close();
