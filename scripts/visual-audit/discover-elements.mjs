#!/usr/bin/env node
// Lists the elements in the first viewport of a page (tag, class, text, box, opacity). Used to find selectors for the
// Services audit before writing probes. node scripts/visual-audit/discover-elements.mjs <url> <label> [width] [height]
import { chromium } from "playwright";

const [url, label = "page", width = "1440", height = "900"] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) }, reducedMotion: "no-preference" });
await page.goto(url, { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(7000);
const rows = await page.evaluate(() => {
  const box = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)].join(","); };
  return Array.from(document.querySelectorAll("h1, h2, p, a, button, img, div, section"))
    .filter((e) => { const b = e.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0 && b.width > 0 && b.height > 0; })
    .filter((e) => e.childElementCount < 3)
    .slice(0, 40)
    .map((e) => `${e.tagName}${typeof e.className === "string" && e.className ? "." + e.className.slice(0, 36) : ""} [${(e.textContent || e.getAttribute("alt") || e.getAttribute("src") || "").trim().replace(/\s+/g, " ").slice(0, 36)}] ${box(e)} op=${getComputedStyle(e).opacity}`);
});
console.log(label);
for (const row of rows) console.log("  " + row);
await browser.close();
