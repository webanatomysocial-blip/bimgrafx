#!/usr/bin/env node
// Timed frames of one ecosystem card through pointer entry and exit.
// node scripts/visual-audit/ecosystem-hover.mjs --site reference|local --card 0-3 --out <dir> [--ms 1600]
// Writes f00.png... and times.tsv (ms, local: reveal transform and logo opacity).
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const index = Number(args.card ?? 0);
const out = resolve(args.out ?? "ecosystem-frames");
const windowMs = Number(args.ms ?? 1600);
const LABELS = ["BIM & GrafX", "Design", "Academy", "Automation"];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const videoDir = args.video ? resolve(args.video) : null;
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: "no-preference",
  ...(videoDir ? { recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } } } : {}),
});
const page = await context.newPage();
const videoT0 = Date.now();
await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(2500);

// Locate the card in page coordinates.
// Reference: the four card photos in the first row, left to right (no aria labels on that page).
// Each frame is an element screenshot of the card box, so page scroll cannot shift the crop.
const handle = await page.evaluateHandle(({ site, index, label }) => {
  if (site === "reference") {
    const imgs = [...document.querySelectorAll("img")]
      .map((img) => ({ img, b: img.getBoundingClientRect() }))
      .filter(({ b }) => b.width >= 300 && b.width <= 360 && b.top + scrollY > 1100 && b.top + scrollY < 1400)
      .sort((a, c) => a.b.left - c.b.left);
    const row = imgs.filter(({ b }) => Math.abs(b.top - imgs[0].b.top) < 2).slice(0, 4);
    let el = row[index].img;
    // Climb to the largest ancestor that is still card-sized (the photo's own frame).
    while (el.parentElement && Math.abs(el.parentElement.getBoundingClientRect().width - el.getBoundingClientRect().width) < 2) el = el.parentElement;
    return el;
  }
  return document.querySelector(`[role="group"][aria-label="${label}"]`);
}, { site, index, label: LABELS[index] });
const rect = await handle.evaluate((el) => {
  const b = el.getBoundingClientRect();
  return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height };
});

// Scroll so the card sits in the lower-middle of the viewport, then hover its centre.
await handle.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
await page.waitForTimeout(900);
const vp = await handle.evaluate((el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
const cx = vp.x;
const cy = vp.y;
await page.mouse.move(5, 5);
await page.waitForTimeout(500);

const rows = [];
const sample = async (label, t0) => {
  const t = Math.round(performance.now() - t0);
  let dom = "";
  if (site === "local") {
    dom = await page.evaluate((lbl) => {
      const card = document.querySelector(`[role="group"][aria-label="${lbl}"]`);
      const reveal = card?.querySelector('[aria-hidden="true"]');
      const logo = card?.querySelector("img, svg");
      return `${getComputedStyle(reveal).transform}\t${logo ? getComputedStyle(logo.closest("[class*=logo]") ?? logo).opacity : ""}`;
    }, LABELS[index]);
  }
  const buf = await handle.screenshot();
  const name = `${String(rows.length).padStart(3, "0")}-${label}.png`;
  writeFileSync(`${out}/${name}`, buf);
  rows.push(`${name}\t${t}\t${dom}`);
};

if (videoDir) {
  // Video mode: one pointer entry and exit, timed against the page clock for frame alignment.
  await page.waitForTimeout(600);
  const box = await handle.evaluate((el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
  const tIn = Date.now() - videoT0;
  await page.mouse.move(cx, cy, { steps: 1 });
  await page.waitForTimeout(windowMs);
  const tOut = Date.now() - videoT0;
  await page.mouse.move(5, 5, { steps: 1 });
  await page.waitForTimeout(windowMs);
  writeFileSync(`${out}/marks.tsv`, `in\t${tIn}\nout\t${tOut}\nbox\t${box.join(",")}\n`);
  await context.close();
  const path = await page.video().path();
  console.log(`video ${path}`);
  await browser.close();
  process.exit(0);
}
const t0 = performance.now();
await page.mouse.move(cx, cy, { steps: 1 });
while (performance.now() - t0 < windowMs) await sample("in", t0);
const t1 = performance.now();
await page.mouse.move(5, 5, { steps: 1 });
while (performance.now() - t1 < windowMs) await sample("out", t1);
writeFileSync(`${out}/times.tsv`, rows.join("\n") + "\n");
console.log(`${site} card ${LABELS[index]} rect=${JSON.stringify(rect)} frames=${rows.length} -> ${out}`);
await browser.close();
