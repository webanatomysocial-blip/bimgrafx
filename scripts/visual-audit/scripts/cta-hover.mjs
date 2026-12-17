// Hovers the first "Start a Project" call to action three times (enter, hold, leave, rest), then a rapid enter and leave.
export default async function run(page, { log }) {
  await page.waitForLoadState("load");
  await page.waitForTimeout(8000);
  const cta = page.getByRole("link", { name: /start a project/i }).first();
  const box = await cta.boundingBox();
  if (!box) throw new Error("CTA not visible");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(20, 20);
  await page.waitForTimeout(800);
  for (let i = 0; i < 3; i++) {
    log(`hover ${i + 1}`);
    await page.mouse.move(x, y, { steps: 6 });
    await page.waitForTimeout(1200);
    await page.mouse.move(20, 20, { steps: 6 });
    await page.waitForTimeout(1200);
  }
  log("rapid");
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(x, y, { steps: 2 });
    await page.waitForTimeout(60);
    await page.mouse.move(20, 20, { steps: 2 });
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(800);
}
