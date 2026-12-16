import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { connection } from "next/server";

/**
 * Called where a CMS read failed and the page would show fallback values.
 * During `next build` it stops the build: fallback values would otherwise be stored as the static page
 * until the next rebuild. At request time it renders that request live, so nothing is prerendered from the outage.
 */
export async function renderLiveOrFailBuild(reason: string): Promise<void> {
  if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    throw new Error(`CMS API unreachable during the production build (${reason}). Start the API and build again. Fallback values are not stored as static pages.`);
  }
  await connection();
}
