// Menu sequence for both sites: open, hold, close, reopen, a rapid close-open, link hover, and close.
// Each click is marked (window.__marks) so the two recordings line up on the click, not on the start of the video.
// The reference header is scroll-driven: it is scrolled to 2000 first, as in the earlier header measurements.
export default async function run(page, { log }) {
  const isRef = page.url().includes("framer");
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(2500);
  if (isRef) {
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(900);
  }
  const toggle = () => (isRef ? page.getByText("Menu", { exact: true }).first() : page.locator("header button[aria-controls]"));
  const clickToggle = async (name, wait = 1600) => {
    const box = await toggle().boundingBox();
    await page.evaluate((n) => (window.__marks = [...(window.__marks ?? []), { name: n, t: Date.now() }]), name);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(wait);
  };
  await page.mouse.move(5, 895);
  await page.waitForTimeout(600);
  log("open");
  await clickToggle("open");
  await page.mouse.move(5, 895);
  await page.waitForTimeout(900);
  log("close");
  await clickToggle("close");
  await page.waitForTimeout(700);
  log("reopen");
  await clickToggle("reopen");
  await page.mouse.move(5, 895);
  await page.waitForTimeout(900);
  log("rapid close then open at 150 ms");
  const box = await toggle().boundingBox();
  await page.evaluate(() => (window.__marks = [...(window.__marks ?? []), { name: "rapid-close", t: Date.now() }]));
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(150);
  await page.evaluate(() => (window.__marks = [...(window.__marks ?? []), { name: "rapid-open", t: Date.now() }]));
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1400);
  log("hover first link");
  const link = isRef ? page.getByText("Who we are", { exact: true }).first() : page.locator("header a:visible", { hasText: "Who we are" }).first();
  const lb = await link.boundingBox();
  await page.evaluate(() => (window.__marks = [...(window.__marks ?? []), { name: "link-hover", t: Date.now() }]));
  await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2, { steps: 4 });
  await page.waitForTimeout(900);
  await page.mouse.move(5, 895);
  await page.waitForTimeout(900);
  log("close");
  await clickToggle("close-final", 1400);
  await page.mouse.move(5, 895);
  await page.waitForTimeout(400);
}
