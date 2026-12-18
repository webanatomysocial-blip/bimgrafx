#!/usr/bin/env node
// Per-frame timeline of the Services hero from first paint: photo rect and transform, title, intro, CTA and shade.
// Samples every animation frame in the page, so the times are wall-clock ms from navigation start.
//   node scripts/visual-audit/hero-timeline.mjs --site reference|local --mode cold|reload|nav --out <dir> [--seconds 6]
// cold: a new page. reload: the same page, reloaded. nav: from / to /services in the same page (client navigation).
// Output: <out>/timeline.json (one row per frame) and <out>/summary.txt (values at 100 ms steps).
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const mode = args.mode ?? "cold";
const seconds = Number(args.seconds ?? 6);
const out = resolve(args.out ?? `visual-audit/services/hero/${site}-${mode}`);
mkdirSync(out, { recursive: true });

const SEL = site === "reference"
  ? { photo: 'img[src*="framerusercontent"]', title: "h1", intro: 'p[class*="framer-text"]', cta: 'div.framer-1qqi085', shade: ".framer-fgjcok-container", photoFilter: "wide" }
  : { photo: 'section[aria-labelledby="services-title"] img', title: "h1", intro: 'section[aria-labelledby="services-title"] p', cta: 'section[aria-labelledby="services-title"] a', shade: 'section[aria-labelledby="services-title"] span[aria-hidden="true"]', photoFilter: "none" };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference", recordVideo: { dir: out, size: { width: 1440, height: 900 } } });
const page = await context.newPage();
await page.addInitScript((sel) => {
  window.__t0 = performance.timeOrigin;
  window.__rows = [];
  const pick = (s) => document.querySelector(s);
  const box = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const sample = () => {
    const photos = Array.from(document.querySelectorAll(sel.photo)).filter((i) => i.getBoundingClientRect().width >= 1400 && i.getBoundingClientRect().top < 40);
    const photo = photos[0] || null;
    const cs = (e) => (e ? getComputedStyle(e) : null);
    const title = pick(sel.title), intro = pick(sel.intro), cta = pick(sel.cta), shade = pick(sel.shade);
    window.__rows.push({
      t: Math.round(performance.now()),
      photo: box(photo), photoTf: photo ? cs(photo).transform : null, photoOp: photo ? cs(photo).opacity : null,
      title: box(title), titleTf: title ? cs(title).transform : null, titleOp: title ? cs(title).opacity : null,
      intro: box(intro), introTf: intro ? cs(intro).transform : null, introOp: intro ? cs(intro).opacity : null,
      cta: box(cta), ctaOp: cta ? cs(cta).opacity : null,
      shadeOp: shade ? cs(shade).opacity : null,
    });
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
}, SEL);

const url = SITES[site] + (site === "reference" ? "/what-we-offer" : "/services");
if (mode === "nav") {
  await page.goto(SITES[site] + (site === "reference" ? "/version-2" : "/"), { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(6000);
  await page.evaluate(() => { window.__navStart = performance.now(); window.__rows = []; });
  // Click the first visible header link to the Services page (the reference links it as ./what-we-offer).
  const clicked = await page.evaluate((hrefs) => {
    const a = [...document.querySelectorAll("a")].find((el) => hrefs.includes(el.getAttribute("href")) && el.getBoundingClientRect().width > 0);
    if (a) a.click();
    return Boolean(a);
  }, site === "reference" ? ["./what-we-offer", "/what-we-offer"] : ["/services"]);
  if (!clicked) throw new Error(`${site}: no visible link to the Services page`);
} else if (mode === "reload") {
  await page.goto(url, { waitUntil: "load", timeout: 120000 });
  await page.waitForTimeout(6000);
  await page.reload({ waitUntil: "commit" });
} else {
  await page.goto(url, { waitUntil: "commit", timeout: 120000 });
}
await page.waitForTimeout(seconds * 1000);
const rows = await page.evaluate(() => window.__rows);
writeFileSync(resolve(out, "timeline.json"), JSON.stringify(rows, null, 1));
const first = rows.length ? rows[0].t : 0;
const lines = [];
for (let at = 0; at <= seconds * 1000; at += 100) {
  const row = rows.reduce((best, r) => (Math.abs(r.t - (first + at)) < Math.abs(best.t - (first + at)) ? r : best), rows[0] || {});
  lines.push(`${String(at).padStart(5)} ms  photo=${JSON.stringify(row.photo)} tf=${String(row.photoTf).slice(0, 40)} op=${row.photoOp}  title=${JSON.stringify(row.title)} op=${row.titleOp}  intro=${JSON.stringify(row.intro)} op=${row.introOp}  cta=${JSON.stringify(row.cta)} op=${row.ctaOp}  shade=${row.shadeOp}`);
}
writeFileSync(resolve(out, "summary.txt"), lines.join("\n") + "\n");
console.log(`${site} ${mode}: ${rows.length} frames, summary at ${out}/summary.txt`);
await context.close();
await browser.close();
