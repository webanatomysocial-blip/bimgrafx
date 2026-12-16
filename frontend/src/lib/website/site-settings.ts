import type { SettingsValues } from "@/lib/api/types";
import { renderLiveOrFailBuild } from "@/lib/cms/fallback";
import { getSettings } from "@/lib/cms/cached";

/**
 * Contact and social values from the CMS settings, for the header menu and the footer.
 * A failed read returns null, so the layout still renders without them. Those values are then left out.
 * The cached read keeps its own window and tag (see src/lib/cms/cached.ts).
 */
export async function getSiteSettings(): Promise<SettingsValues | null> {
  try {
    const envelope = await getSettings();
    return envelope?.data ?? null;
  } catch {
    await renderLiveOrFailBuild("site settings");
    return null;
  }
}
