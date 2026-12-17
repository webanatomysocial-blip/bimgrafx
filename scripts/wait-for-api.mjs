#!/usr/bin/env node
// Waits until the API answers its health check with a connected database, then exits 0.
// `npm run dev` runs this before the website, so Next.js starts only once the API it reads can serve data.
// Bounded: after DEV_API_TIMEOUT_MS (default 60000) it exits 1 and says why. Polls every 300 ms; no fixed delay.
const url = `${process.env.BACKEND_URL ?? "http://localhost:5000"}/api/health`;
const timeoutMs = Number(process.env.DEV_API_TIMEOUT_MS ?? 60_000);
const started = Date.now();
let lastReason = "no response yet";

async function apiIsReady() {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2_000) });
    const body = await res.json().catch(() => null);
    if (body?.success === true && body?.database === "connected") return true;
    if (body?.server === "running") lastReason = "the API is running but cannot reach MySQL";
    else lastReason = `HTTP ${res.status} from ${url}, which is not the Bimgrafx API`;
  } catch (error) {
    const code = error?.cause?.code ?? error?.cause?.errors?.[0]?.code ?? error?.name;
    lastReason = `no connection to ${url} (${code})`;
  }
  return false;
}

console.log(`Waiting for the API at ${url} before starting the website...`);
while (!(await apiIsReady())) {
  if (Date.now() - started >= timeoutMs) {
    console.error(
      `The API was not ready after ${Math.round(timeoutMs / 1000)} s: ${lastReason}.\n` +
        "Check the api output above. Usual causes: MySQL is not running, the DB_* values in backend/.env are wrong, " +
        "or the API port is already in use by another program. The website was not started.",
    );
    process.exit(1);
  }
  await new Promise((resolve) => setTimeout(resolve, 300));
}
console.log(`API ready at ${url} (database connected). Starting the website.`);
