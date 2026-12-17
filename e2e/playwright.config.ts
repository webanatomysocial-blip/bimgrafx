import { defineConfig, devices } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { randomBytes } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { API_ORIGIN, API_PORT, WEB_ORIGIN, WEB_PORT } from "./support/paths";
import { assertTestDatabase } from "../backend/src/config/db-safety";

const root = path.resolve(__dirname, "..");
const backendDir = path.join(root, "backend");
const frontendDir = path.join(root, "frontend");
const TEST_DB = "bimgrafx_test";
// Temporary public route for the transition tests. Kept out of git (frontend/.gitignore) and removed after the run.
const TRANSITION_PROBE = path.join(frontendDir, "src/app/(website)/e2e-transition-probe/page.tsx");
const TRANSITION_PROBE_SOURCE = `export default function TransitionProbe() {\n  return <h1>Transition probe</h1>;\n}\n`;
assertTestDatabase(TEST_DB, "Playwright E2E suite");
// Every child process (seed, migrate, API server) inherits this and applies the same guard.
process.env.BGX_TEST_RUN = "1";
// E2E_TARGET=production runs the same suite against `node dist/server.js` and `next start` (build first).
const production = process.env.E2E_TARGET === "production";
const distDir = production ? ".next-prod" : ".next-e2e";
// A dedicated temp folder: the real storage directory is never used by the E2E suite.
const uploadDir = path.join(os.tmpdir(), "bgx-e2e-uploads");

// Credentials are generated for each run and handed to the seed script and the tests through the environment only.
process.env.E2E_ADMIN_PASSWORD ??= `${randomBytes(16).toString("base64url")}Aa1!`;
process.env.E2E_EDITOR_PASSWORD ??= `${randomBytes(16).toString("base64url")}Bb2!`;
// Shared by the API (REVALIDATE_SECRET) and the frontend (CMS_REVALIDATE_SECRET) so every CMS write in the run really invalidates.
process.env.E2E_REVALIDATE_SECRET ??= randomBytes(32).toString("base64url");
process.env.E2E_UPLOAD_DIR = uploadDir;
process.env.TEST_DB_NAME = TEST_DB;

// Reset the disposable test database and create the two test accounts once, before any server starts.
// Workers load this file too; the flag they inherit stops them from resetting the database mid-run.
if (!process.env.BGX_E2E_SEEDED) {
  execFileSync(process.execPath, ["--import", "tsx", "tests/e2e/seed.ts"], { cwd: backendDir, env: process.env, stdio: "inherit" });
  // A second public route, so the page transition has a destination. Removed again by support/teardown.ts.
  fs.mkdirSync(path.dirname(TRANSITION_PROBE), { recursive: true });
  fs.writeFileSync(TRANSITION_PROBE, TRANSITION_PROBE_SOURCE);
  process.env.BGX_E2E_SEEDED = "1";
}

const apiEnv = {
  ...process.env,
  NODE_ENV: "development",
  PORT: String(API_PORT),
  DB_NAME: TEST_DB,
  FRONTEND_URL: WEB_ORIGIN,
  UPLOAD_DIR: uploadDir,
  // Every test signs in, so the production login limit would be hit during the run. Kept high for E2E only.
  LOGIN_RATE_LIMIT_MAX: "500",
  FRONTEND_REVALIDATE_URL: `${WEB_ORIGIN}/cms-revalidate`,
  REVALIDATE_SECRET: process.env.E2E_REVALIDATE_SECRET,
};

export default defineConfig({
  testDir: "tests",
  globalTeardown: "./support/teardown.ts",
  outputDir: path.join(root, "test-results"),
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    baseURL: WEB_ORIGIN,
    actionTimeout: 15_000,
    navigationTimeout: 60_000,
    // Traces contain request headers, so they stay off to keep session cookies out of reports.
    trace: "off",
    screenshot: "only-on-failure",
    video: "off",
  },
  webServer: [
    {
      command: production ? "node dist/server.js" : "node --import tsx src/server.ts",
      cwd: backendDir,
      url: `${API_ORIGIN}/api/health`,
      env: { ...apiEnv, NODE_ENV: production ? "production" : "development" },
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: "ignore",
      stderr: "pipe",
    },
    {
      command: production ? `npx next start -p ${WEB_PORT}` : `npx next dev -p ${WEB_PORT}`,
      cwd: frontendDir,
      url: `${WEB_ORIGIN}/admin/login`,
      env: { ...process.env, BACKEND_URL: API_ORIGIN, CMS_REVALIDATE_SECRET: process.env.E2E_REVALIDATE_SECRET, NEXT_DIST_DIR: distDir, NEXT_TELEMETRY_DISABLED: "1" },
      reuseExistingServer: false,
      timeout: 240_000,
      stdout: "ignore",
      stderr: "pipe",
    },
  ],
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      dependencies: ["setup"],
      testIgnore: [/auth\.setup\.ts/, /responsive\.spec\.ts/],
    },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 834, height: 1112 } },
      dependencies: ["setup"],
      // Responsive layout, then the Insights and Projects listings (Load More, filters, errors) at tablet width.
      testMatch: [/responsive\.spec\.ts/, /homepage\.spec\.ts/, /load-more\.spec\.ts/, /listings-responsive\.spec\.ts/],
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      dependencies: ["setup"],
      testMatch: [/responsive\.spec\.ts/, /homepage\.spec\.ts/, /load-more\.spec\.ts/, /listings-responsive\.spec\.ts/],
    },
  ],
});
