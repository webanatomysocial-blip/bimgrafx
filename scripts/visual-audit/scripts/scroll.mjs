// Full-page scroll at three speeds, a pause at each pass end, then a reverse pass. Wheel deltas and timing are fixed,
// so every site gets the same input. Lenis (ours) smooths the wheel; the reference scrolls natively.
const PASSES = [
  { name: "slow", dy: 40, steps: 120, every: 80 },
  { name: "normal", dy: 100, steps: 60, every: 40 },
  { name: "fast", dy: 300, steps: 30, every: 20 },
];

export default async function run(page, { log, width, height }) {
  await page.waitForLoadState("load");
  await page.waitForTimeout(8000);
  await page.mouse.move(width / 2, height / 2);
  for (const pass of PASSES) {
    log(`pass ${pass.name}`);
    for (let i = 0; i < pass.steps; i++) {
      await page.mouse.wheel(0, pass.dy);
      await page.waitForTimeout(pass.every);
    }
    await page.waitForTimeout(1500);
  }
  log("reverse pass");
  for (let i = 0; i < 120; i++) {
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(1500);
}
