import fs from "node:fs";
import { ADMIN_STATE, EDITOR_STATE } from "./paths";

/** Session cookies from the run are removed when it ends. */
export default function globalTeardown() {
  for (const file of [ADMIN_STATE, EDITOR_STATE]) fs.rmSync(file, { force: true });
}
