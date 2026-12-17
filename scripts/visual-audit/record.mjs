#!/usr/bin/env node
// Records one page on one site with a fixed input script, and logs per-frame element geometry.
//   node scripts/visual-audit/record.mjs --site reference|local --route home --viewport 1440x900 --script load --out visual-audit/homepage/desktop/reference
//   Mode B: add --target-ref '<css>' --target-local '<css>' to log that element per frame, and use a script such as hover-target.mjs.
//   Scripts can mark events with window.__marks.push({name, t: Date.now()}); marks are written to probe.json.
// Output: <out>/video.webm (Chromium recording, about 25 fps), <out>/probe.json (one row per animation frame, wall-clock ms).
// The same script on both sites gives the same input sequence. Smooth-scroll inertia still differs by implementation (Lenis vs native).
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { SITES, ROUTES, VIEWPORTS, PROBES } from "./sites.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []));
const site = args.site ?? "local";
const route = args.route ?? "home";
const [width, height] = VIEWPORTS[args.viewport ?? "1440x900"] ?? (() => { throw new Error(`Unknown viewport ${args.viewport}`); })();
const scriptName = args.script ?? "load";
// Optional interaction target (Mode B). Its geometry is logged per frame as the probe "target".
const targetSelector = site === "reference" ? args["target-ref"] : args["target-local"];
const out = resolve(args.out ?? `visual-audit/${route}/${site}`);
const url = SITES[site] + ROUTES[route][site];

const { default: runScript } = await import(`./scripts/${scriptName}.mjs`);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
  reducedMotion: "no-preference",
  colorScheme: "light",
  recordVideo: { dir: out, size: { width, height } },
});
const page = await context.newPage();
const videoStart = Date.now();

// Samples the probe elements on every animation frame. Rows are wall-clock ms, so two recordings can be aligned.
// The sampler runs document.querySelector, which cannot take Playwright selectors such as :has-text, so the target is tagged after load.
const probeSelectors = targetSelector ? { ...PROBES[site], target: "[data-bgx-target]" } : PROBES[site];
await page.addInitScript((selectors) => {
  window.__probe = [];
  const sample = () => {
    const row = { t: Date.now(), scrollY: Math.round(scrollY), docH: document.documentElement.scrollHeight };
    for (const [name, selector] of Object.entries(selectors)) {
      const el = document.querySelector(selector);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      row[name] = [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10, Math.round(+cs.opacity * 1000) / 1000, cs.transform === "none" ? "" : cs.transform, cs.clipPath === "none" ? "" : cs.clipPath];
    }
    window.__probe.push(row);
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
}, probeSelectors);

await page.goto(url, { waitUntil: "commit", timeout: 120000 });
if (targetSelector) {
  const t = page.locator(targetSelector).first();
  await t.waitFor({ state: "attached", timeout: 60000 });
  await t.evaluate((el) => el.setAttribute("data-bgx-target", ""));
}
const log = (msg) => console.log(`[${site}/${route}/${args.viewport ?? "1440x900"}/${scriptName}] ${msg}`);
await runScript(page, { log, width, height, targetSelector });
const probe = await page.evaluate(() => window.__probe);
const marks = await page.evaluate(() => window.__marks ?? []);
const video = page.video();
await context.close();
const videoPath = await video.path();
const finalVideo = resolve(out, "video.webm");
const { renameSync } = await import("node:fs");
renameSync(videoPath, finalVideo);
writeFileSync(resolve(out, "probe.json"), JSON.stringify({ site, route, viewport: `${width}x${height}`, script: scriptName, url, videoStart, fps: "chromium recording (about 25 fps)", rows: probe, marks, targetSelector: targetSelector ?? null }, null, 1));
await browser.close();
log(`done: ${probe.length} probe rows -> ${out}`);
