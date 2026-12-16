import type { MetadataRoute } from "next";
import { renderLiveOrFailBuild } from "@/lib/cms/fallback";
import { getSeoPages } from "@/lib/cms/cached";
import { getSiteOrigin, isIndexingEnabled } from "@/lib/seo/config";
import { UNDER_DEVELOPMENT_PATHS } from "@/lib/website/routes";

// Lists implemented static pages that the API marks eligible (indexable, not a canonical copy).
// Planned pages are never listed. Blog and project detail routes do not exist on the site yet, so they are not listed.
// No lastModified is sent: the SEO row time is not the page's content change time, so it would be a fake date.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  if (!origin || !isIndexingEnabled()) return [];
  let envelope;
  try {
    envelope = await getSeoPages();
  } catch (error) {
    // Serve an empty sitemap rather than a broken one. The error type is logged, not its message.
    console.error("Sitemap SEO read failed:", error instanceof Error ? error.name : "unknown");
    await renderLiveOrFailBuild("sitemap"); // an empty sitemap must not become the built sitemap.xml
    return [];
  }
  return (envelope?.data ?? [])
    .filter((page) => page.sitemapEligible && !UNDER_DEVELOPMENT_PATHS.has(page.path))
    .map((page) => ({ url: new URL(page.path, origin).toString() }));
}
