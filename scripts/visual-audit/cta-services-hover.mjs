#!/usr/bin/env node
// "Our Work" hover on the Services hero, reference and local. Samples the CTA's computed styles and the moving
// label and arrow tracks over time after pointer entry and exit.
// node scripts/visual-audit/cta-services-hover.mjs --site reference|local --out <dir> [--ms 900]
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { SITES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const out = resolve(args.out ?? "cta-hover");
const windowMs = Number(args.ms ?? 900);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(SITES[site] + (site === "reference" ? "/what-we-offer" : "/services"), { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(3000);

// The CTA anchor is the element whose text starts with "Our Work".
const handle = await page.evaluateHandle(() => [...document.querySelectorAll("a,button")].find((e) => e.textContent.trim().startsWith("Our Work")));
const el = handle.asElement();
if (!el) throw new Error("Our Work CTA not found");
await el.scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
const box = await el.boundingBox();
const cx = box.x + box.width / 2;
const cy = box.y + box.height / 2;

const styles = () => el.evaluate((a) => {
  const pick = (e) => e ? getComputedStyle(e) : null;
  const kids = [...a.querySelectorAll("*")];
  const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)].join(","); };
  const label = a.firstElementChild;
  const arrow = a.lastElementChild;
  const track = kids.find((k) => /track|roll/i.test(k.className?.toString() ?? ""));
  return {
    bg: getComputedStyle(label).backgroundColor,
    color: getComputedStyle(label).color,
    labelBox: r(label),
    arrowBox: r(arrow),
    arrowBg: pick(arrow).backgroundColor,
    trackTransform: track ? getComputedStyle(track).transform : "n/a",
    trackTransition: track ? getComputedStyle(track).transition.slice(0, 80) : "n/a",
    cursor: getComputedStyle(a).cursor,
    childTags: kids.slice(0, 6).map((k) => k.tagName + "." + (k.className?.toString() ?? "").split(" ")[0].slice(-14)).join(" "),
  };
});

const rows = [];
const clip = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 };
mkdirSync(`${out}/${site}`, { recursive: true });
const snap = async (phase, t) => writeFileSync(`${out}/${site}/${phase}-${String(t).padStart(4, "0")}.png`, await page.screenshot({ clip }));
await snap("rest", 0);
rows.push({ phase: "rest", t: 0, ...(await styles()) });
await page.mouse.move(cx, cy, { steps: 2 });
const t0 = Date.now();
while (Date.now() - t0 < windowMs) {
  const t = Date.now() - t0;
  rows.push({ phase: "in", t, ...(await styles()) });
  await snap("in", t);
  await page.waitForTimeout(60);
}
await page.mouse.move(5, 5, { steps: 2 });
const t1 = Date.now();
while (Date.now() - t1 < windowMs) {
  const t = Date.now() - t1;
  rows.push({ phase: "out", t, ...(await styles()) });
  await snap("out", t);
  await page.waitForTimeout(60);
}
writeFileSync(`${out}/${site}.json`, JSON.stringify({ site, box, rows }, null, 2));
const first = (phase, pred) => rows.find((r) => r.phase === phase && pred(r));
console.log(JSON.stringify({ site, rest: rows[0], inFirst: rows.find((r) => r.phase === "in"), inLast: [...rows].reverse().find((r) => r.phase === "in"), outLast: [...rows].reverse().find((r) => r.phase === "out") }, null, 1));
await browser.close();
