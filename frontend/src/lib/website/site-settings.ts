import type { SettingsValues } from "@/lib/api/types";
import { readCms } from "@/lib/cms/fallback";
import { getSettings } from "@/lib/cms/cached";

/**
 * Contact and social values from the CMS settings, for the header menu and the footer.
 * A temporary outage returns null, so the layout still renders without them. Those values are then left out.
 * The cached read keeps its own window and tag (see src/lib/cms/cached.ts).
 */
export async function getSiteSettings(): Promise<SettingsValues | null> {
  const read = await readCms("site settings", () => getSettings());
  return read.status === "ok" ? (read.value?.data ?? null) : null;
}
