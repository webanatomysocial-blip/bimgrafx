import fs from "node:fs";
import path from "node:path";
import { ADMIN_STATE, EDITOR_STATE } from "./paths";

/** Session cookies from the run are removed when it ends. */
export default function globalTeardown() {
  for (const file of [ADMIN_STATE, EDITOR_STATE]) fs.rmSync(file, { force: true });
  // The transition probe route is test-only.
  fs.rmSync(path.resolve(__dirname, "../../frontend/src/app/(website)/e2e-transition-probe"), { recursive: true, force: true });
}
