#!/usr/bin/env node
// Scroll-position probe for the Services photo stage: for each of the ten photos, the scroll offset at which its frame
// enters (top = viewport bottom) and at which it is pinned (top = 0), plus the stage frame size.
// node scripts/visual-audit/showcase-transitions.mjs --site reference|local --out <file.json> [--step 10] [--reverse]
// --reverse: the exact checkpoints are reached by scrolling upwards (from below each transition), not downwards.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const out = resolve(args.out ?? "showcase-transitions.json");
const step = Number(args.step ?? 10);
const reverse = "reverse" in args;
mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(1500);
// Warm the lazy photos before measuring.
for (let y = 0; y < 16000; y += 700) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(90);
}

// Stage photo elements in document order: local uses its stage class, the reference uses the 672px-wide photos on the right.
const stageFrames = await page.evaluate((siteName) => {
  const imgs = [...document.querySelectorAll("img")]
    .map((img) => ({ img, r: img.getBoundingClientRect() }))
    .filter(({ r }) => (siteName === "local" ? (r.height > 880 && r.width > 600 && r.width < 800) : (r.height > 880 && r.width > 600 && r.width < 800)));
  return imgs.map(({ img }) => ({ top: img.getBoundingClientRect().top + scrollY, left: img.getBoundingClientRect().left, w: img.getBoundingClientRect().width, h: img.getBoundingClientRect().height, src: (img.currentSrc || img.src).replace(/\?.*$/, "").split("/").pop() }));
}, site);

// Scan the whole page: sticky frames read differently after the warm-up scroll, so no start offset is assumed.
const startY = 0;
const endY = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);

const samples = [];
for (let y = startY; y <= endY; y += step) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(8);
  const tops = await page.evaluate(() => [...document.querySelectorAll("img")]
    .map((img) => img.getBoundingClientRect())
    .filter((r) => r.height > 880 && r.width > 600 && r.width < 800)
    .map((r) => [Math.round(r.top), Math.round(r.left), Math.round(r.width), Math.round(r.height)]));
  samples.push({ y, tops });
}

// Per frame: first scroll where its top is <= 900 (entering) and <= 0 (pinned).
const frameCount = Math.max(...samples.map((s) => s.tops.length));
const result = Array.from({ length: frameCount }, (_, i) => {
  // Frames are listed in document order; the first sample that has frame i with top <= 900 marks its entry.
  const at = (threshold) => samples.find((s) => s.tops[i] && s.tops[i][0] <= threshold)?.y ?? null;
  const frame = samples.find((s) => s.tops[i] && s.tops[i][0] <= 900)?.tops[i] ?? null;
  return { index: i + 1, src: stageFrames[i]?.src ?? null, frameRect: frame, enterAt: at(900), pinnedAt: at(0) };
});
// Exact checkpoints: for each transition (frame k enters at its entry offset and pins 900px later), the incoming frame's top
// at 0/25/50/75/100% of the scroll distance, measured at those exact scroll positions.
const checkpoints = [];
for (let k = 1; k < result.length; k++) {
  const entry = result[k].enterAt;
  if (entry === null) continue;
  const rows = [];
  const pcts = reverse ? [100, 75, 50, 25, 0] : [0, 25, 50, 75, 100];
  if (reverse) {
    // Arrive from below: scroll past the transition's end first, so every checkpoint is reached by an upward move.
    await page.evaluate((v) => window.scrollTo(0, v), entry + 1200);
    await page.waitForTimeout(120);
  }
  for (const pct of pcts) {
    const y = entry + (900 * pct) / 100;
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(30);
    const tops = await page.evaluate(() => [...document.querySelectorAll("img")]
      .map((img) => img.getBoundingClientRect())
      .filter((r) => r.height > 880 && r.width > 600 && r.width < 800)
      .map((r) => Math.round(r.top)));
    rows.push({ pct, scrollY: Math.round(y), incomingTop: tops[k] ?? null, outgoingTop: tops[k - 1] ?? null });
  }
  checkpoints.push({ transition: `${k}->${k + 1}`, rows });
}
writeFileSync(out, JSON.stringify({ site, step, reverse, frames: result, checkpoints, samples: samples.length }, null, 2));
console.log(JSON.stringify(result.map((r) => [r.index, r.src, r.frameRect, r.enterAt, r.pinnedAt])));
await browser.close();
