// The loading sequence only: wait until the intro has had time to finish and the page is still.
export default async function run(page, { log }) {
  await page.waitForLoadState("load");
  await page.waitForTimeout(8000);
  log("loaded, waited 8 s");
}
