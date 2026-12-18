// Scroll the page, open the menu, follow "Contact" and check the page change. Both sites are clicked the same way.
export default async function run(page, { log }) {
  const isRef = page.url().includes("framer");
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(2500);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1200);
  const toggle = isRef ? page.getByText("Menu", { exact: true }).first() : page.locator("header button[aria-controls]");
  const box = await toggle.boundingBox();
  await page.evaluate(() => (window.__marks = [...(window.__marks ?? []), { name: "open-after-scroll", t: Date.now() }]));
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1500);
  log("follow Contact");
  const contact = isRef ? page.getByText("Contact", { exact: true }).first() : page.locator("header a:visible", { hasText: "Contact" }).first();
  const cb = await contact.boundingBox();
  await page.evaluate(() => (window.__marks = [...(window.__marks ?? []), { name: "click-contact", t: Date.now() }]));
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  await page.waitForTimeout(3000);
}
