#!/usr/bin/env node
// Mode A: position-based capture. Scrolls both sites to the same section-relative progress, waits for the scroll to
// settle, then records geometry, opacity, transform, scale and clip-path, plus one screenshot per step.
// Use it for scroll-linked animations, sticky and pinned sections, and layout checks at a given scroll position.
//
//   node scripts/visual-audit/position-capture.mjs --site reference|local --route home --viewport 1440x900 \
//     --sel-ref '<css>' --sel-local '<css>' --name process --steps 0,10,25,50,75,90,100 [--reverse] \
//     [--domain-end-px <n>] --out visual-audit/homepage/desktop/position-process
//
// Progress domain: 0 % is when the section top reaches the viewport top, 100 % is when the section bottom reaches the
// viewport bottom (sectionHeight minus viewport height). Override with --domain-end-px (px of scroll after the top).
// Forward steps run first. --reverse then repeats them from the last step back to the first, in the same page session,
// so hysteresis and reversal can be compared.
//
// --scope: probes are searched inside the section (use for sections with generic child selectors such as h2 or img).
// --probe "key=selector;key2=selector2": extra probes, added to the site's named probes.
// Output: <out>/positions.json, and <out>/<label>-<dir>-<pct>.png per step.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { SITES, ROUTES, VIEWPORTS, PROBES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1] ?? true]] : acc), []));
const site = args.site ?? "local";
const route = args.route ?? "home";
const [width, height] = VIEWPORTS[args.viewport ?? "1440x900"] ?? [1440, 900];
const name = args.name ?? "section";
const selector = site === "reference" ? args["sel-ref"] : args["sel-local"];
if (!selector) throw new Error(`Pass --sel-ref or --sel-local for the ${site} section.`);
const steps = (args.steps ?? "0,10,25,50,75,90,100").split(",").map(Number);
const out = resolve(args.out ?? `visual-audit/${route}/position-${name}`);
const url = SITES[site] + ROUTES[route][site];
const label = site === "reference" ? "ref" : "local";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
await page.goto(url, { waitUntil: "load", timeout: 120000 });
// Let the intro and the first layout settle before measuring. The intro locks scrolling until it ends.
await page.waitForTimeout(9000);

const section = await page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: Math.round(r.top + scrollY), height: Math.round(r.height) };
}, selector);
if (!section) throw new Error(`No element matches ${selector} on ${site}.`);

const endPx = args["domain-end-px"] ? Number(args["domain-end-px"]) : section.height - height;
const start = section.top;
const end = start + endPx;

const probeMap = { ...PROBES[site], section: selector };
if (args.probe) for (const pair of String(args.probe).split(";")) { const [k, v] = pair.split("="); probeMap[k] = v; }

async function settle() {
  let last = null;
  let stable = 0;
  for (let i = 0; i < 40 && stable < 3; i++) {
    const y = await page.evaluate(() => Math.round(scrollY));
    stable = y === last ? stable + 1 : 0;
    last = y;
    await page.waitForTimeout(100);
  }
  return last;
}

async function measure(direction, pct, target) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(target));
  const y = await settle();
  await page.waitForTimeout(300);
  const data = await page.evaluate(([map, scopeSel]) => {
    const root = scopeSel ? document.querySelector(scopeSel) : document;
    const out = {};
    for (const [key, sel] of Object.entries(map)) {
      const el = key === "section" ? document.querySelector(scopeSel) : root.querySelector(sel);
      if (!el) { out[key] = null; continue; }
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const m = cs.transform === "none" ? null : new DOMMatrixReadOnly(cs.transform);
      out[key] = {
        rect: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10),
        opacity: Math.round(Number(cs.opacity) * 1000) / 1000,
        transform: cs.transform === "none" ? "" : cs.transform,
        scaleX: m ? Math.round(Math.hypot(m.a, m.b) * 1000) / 1000 : 1,
        translate: m ? [Math.round(m.e * 10) / 10, Math.round(m.f * 10) / 10] : [0, 0],
        clipPath: cs.clipPath === "none" ? "" : cs.clipPath,
      };
    }
    return out;
  }, [probeMap, args.scope ? selector : null]);
  const file = `${label}-${direction}-${String(pct).padStart(3, "0")}.png`;
  await page.screenshot({ path: resolve(out, file) });
  return {
    direction,
    pct,
    target: Math.round(target),
    scrollY: y,
    progress: Math.round(((y - start) / (end - start)) * 1000) / 1000,
    file,
    probes: data,
  };
}

const results = [];
for (const pct of steps) results.push(await measure("forward", pct, start + ((end - start) * pct) / 100));
if (args.reverse) for (const pct of [...steps].reverse()) results.push(await measure("reverse", pct, start + ((end - start) * pct) / 100));

const doc = {
  site,
  label,
  route,
  viewport: `${width}x${height}`,
  name,
  url,
  selector,
  domain: { sectionTop: start, sectionHeight: section.height, startPx: start, endPx: end, viewportHeight: height },
  steps: results,
};
writeFileSync(resolve(out, "positions.json"), JSON.stringify(doc, null, 2));
await browser.close();
console.log(`${label}: ${results.length} steps -> ${resolve(out, "positions.json")}`);
