import type { MetadataRoute } from "next";
import { getSiteOrigin, isIndexingEnabled } from "@/lib/seo/config";

// Staging and any environment without SEO_INDEXING_ENABLED block every crawler. Production allows the public site only.
export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  if (!origin || !isIndexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/cms-revalidate"] },
    sitemap: new URL("/sitemap.xml", origin).toString(),
  };
}
