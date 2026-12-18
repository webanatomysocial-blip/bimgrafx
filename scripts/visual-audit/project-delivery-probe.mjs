#!/usr/bin/env node
// Landmark probe for the Project Delivery page: text and image rectangles in document coordinates at fixed scroll offsets.
//   node scripts/visual-audit/project-delivery-probe.mjs --site reference|local --out <file.json> [--width 1440] [--height 900]
// Text landmarks match the first text node containing each string; image rectangles list every image over 150 px wide.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const out = resolve(args.out ?? "project-delivery-probe.json");
const width = Number(args.width ?? 1440);
const height = Number(args.height ?? 900);
mkdirSync(dirname(out), { recursive: true });

const TEXTS = ["Project Delivery", "Delivering coordinated", "Our Work", "Project Management", "Benefits", "Quality Management",
  "Collaboration", "Global Delivery", "BIM Management", "How to engage us", "We offer flexible", "Get in Touch", "Virtual Studio",
  "Staff Augmentation", "Lump-sum", "Business Centre", "OFFICES", "India", "UAE", "USA", "Back to top", "Subscribe"];
const SCROLLS = [0, 421, 1056, 2000, 3000, 3697, 4025, 4446];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
const url = SITES[site] + (site === "reference" ? "/project-delivery" : "/project-delivery");
await page.goto(url, { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(3000);
const docH = await page.evaluate(() => document.documentElement.scrollHeight);

const measure = () => page.evaluate((texts) => {
  const abs = (r) => [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)];
  const texts_ = {};
  for (const t of texts) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.includes(t) && node.parentElement && node.parentElement.getBoundingClientRect().height > 0) {
        texts_[t] = abs(node.parentElement.getBoundingClientRect());
        break;
      }
    }
  }
  const images = [...document.querySelectorAll("img")].map((img) => ({ img, r: img.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 150 && r.height > 60)
    .map(({ img, r }) => ({ src: (img.currentSrc || img.src).replace(/\?.*$/, "").split("/").pop().slice(0, 40), rect: abs(r), opacity: getComputedStyle(img).opacity }));
  return { texts: texts_, images, scrollY: Math.round(scrollY) };
}, TEXTS);

const samples = {};
for (const y of SCROLLS) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(700);
  samples[y] = await measure();
}
writeFileSync(out, JSON.stringify({ site, width, height, docH, samples }, null, 1));
console.log(`${site} ${width}x${height} docH=${docH} -> ${out}`);
await browser.close();
