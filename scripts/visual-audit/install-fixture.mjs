#!/usr/bin/env node
// Puts the authorised reference photo into the isolated E2E upload folder, where the test project's cover is served from.
//   node scripts/visual-audit/install-fixture.mjs
// Run after each E2E run, because the seed resets the upload folder to a synthetic PNG.
// The photo is the Framer reference's featured image (https://framerusercontent.com/images/3mrCY5kNKKdGMZHHqjFcpg6IhmM.png).
// It is kept in visual-audit/fixtures/ (gitignored) and never enters the public assets or the main database.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const source = join(root, "visual-audit", "fixtures", "reference-featured.png");
if (!existsSync(source)) {
  console.error(`Missing ${source}. Download the reference featured image (URL in the comment above) into that path first.`);
  process.exit(1);
}
const uploads = join(tmpdir(), "bgx-e2e-uploads");
if (!uploads.includes("bgx-e2e-uploads")) throw new Error("Refusing to write outside the E2E upload folder.");
const target = join(uploads, "portfolio", "test-cover.png");
mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log(`Installed the reference fixture photo at ${target}`);
