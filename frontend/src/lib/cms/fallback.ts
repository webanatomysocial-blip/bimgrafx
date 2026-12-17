import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { connection } from "next/server";
import { CmsUnavailableError } from "./public-api";

/**
 * Called where a CMS read failed and the page would show fallback values.
 * During `next build` it stops the build: fallback values would otherwise be stored as the static page
 * until the next rebuild. At request time it renders that request live, so nothing is prerendered from the outage.
 * Call it inside a <Suspense> boundary: connection() is not allowed in a static shell that is prerendered outside one.
 */
export async function renderLiveOrFailBuild(reason: string): Promise<void> {
  if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    throw new Error(`CMS API unreachable during the production build (${reason}). Start the API and build again. Fallback values are not stored as static pages.`);
  }
  await connection();
}

export type CmsRead<T> = { status: "ok"; value: T } | { status: "unavailable" };

/**
 * Runs one CMS read where an outage has a fallback. A temporary outage logs one warning with the reason (no address)
 * and returns "unavailable"; the caller shows its fallback for this request only. Any other error is thrown unchanged,
 * so a bad response or a code bug stays visible.
 */
export async function readCms<T>(label: string, read: () => Promise<T>): Promise<CmsRead<T>> {
  try {
    return { status: "ok", value: await read() };
  } catch (error) {
    if (!(error instanceof CmsUnavailableError)) throw error;
    console.warn(`CMS unavailable for ${label}: ${error.reason}. Showing the fallback for this request only; nothing is cached.`);
    await renderLiveOrFailBuild(label);
    return { status: "unavailable" };
  }
}
