// Mode B: moves the pointer onto the target (passed as targetSelector), holds, leaves, holds, then repeats the enter and
// leave twice more. The moves use fixed steps and waits, so both sites get the same input. Each enter and leave is marked
// in window.__marks with wall-clock time, so probe.json rows can be aligned to the input.
export default async function run(page, { log, width, height, targetSelector }) {
  if (!targetSelector) throw new Error("hover-target needs --target-ref or --target-local.");
  await page.waitForLoadState("load");
  await page.waitForTimeout(8000);
  const target = page.locator(targetSelector).first();
  await target.waitFor({ state: "visible", timeout: 20000 });
  // Bring the target into view first: boundingBox is viewport-relative, so an off-screen target would never be hovered.
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const box = await target.boundingBox();
  if (!box) throw new Error("Target has no box.");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const mark = (name) => page.evaluate((n) => { (window.__marks ??= []).push({ name: n, t: Date.now() }); }, name);
  await page.mouse.move(Math.max(4, width - 4), Math.max(4, height - 4));
  await page.waitForTimeout(1200);
  for (let i = 0; i < 3; i++) {
    log(`enter ${i + 1}`);
    await mark(`enter-${i + 1}`);
    await page.mouse.move(x, y, { steps: 8 });
    await page.waitForTimeout(1500);
    log(`leave ${i + 1}`);
    await mark(`leave-${i + 1}`);
    await page.mouse.move(Math.max(4, width - 4), Math.max(4, height - 4), { steps: 8 });
    await page.waitForTimeout(1500);
  }
}
