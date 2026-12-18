#!/usr/bin/env node
// Engage-section scroll curve for the Project Delivery page: the central photo and the four option cards, sampled every
// --step px from --from to --to. Output is document coordinates, so the sticky hold shows as a constant viewport top.
//   node scripts/visual-audit/engage-curve.mjs --site reference|local --out <file.json> [--from 3300] [--to 4800] [--step 50]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const out = resolve(args.out ?? "engage-curve.json");
const from = Number(args.from ?? 3300), to = Number(args.to ?? 4800), step = Number(args.step ?? 50);
mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(SITES[site] + "/project-delivery", { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(2500);
// Warm the page so lazy images are loaded before the curve.
for (let y = 0; y < to + 600; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(40); }

const rows = [];
for (let y = from; y <= to; y += step) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(350);
  rows.push({ y, ...(await page.evaluate(() => {
    const abs = (r) => [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)];
    const find = (t) => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) if (n.textContent.trim() === t && n.parentElement.getBoundingClientRect().height > 0) return abs(n.parentElement.getBoundingClientRect());
      return null;
    };
    // The portrait: the largest image between 300 and 600 px tall in the engage area.
    const candidates = [...document.querySelectorAll("img")]
      .filter((i) => { const r = i.getBoundingClientRect(); return r.height >= 250 && r.height <= 600 && r.width >= 150 && r.width <= 400 && r.top + scrollY > 3000 && r.top + scrollY < 4900; })
      .sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height);
    const portrait = candidates[0] ?? null;
    return {
      portrait: portrait ? abs(portrait.getBoundingClientRect()) : null,
      portraitOpacity: portrait ? Number(getComputedStyle(portrait).opacity) : null,
      virtualStudio: find("Virtual Studio"),
      staffAugmentation: find("Staff Augmentation"),
      lumpSum: find("Lump-sum"),
      businessCentre: find("Business Centre"),
    };
  })) });
}
writeFileSync(out, JSON.stringify({ site, from, to, step, rows }, null, 1));
console.log(`${site}: ${rows.length} samples -> ${out}`);
await browser.close();
