import type { Metadata } from "next";
import { renderLiveOrFailBuild } from "@/lib/cms/fallback";
import { getSeoPage } from "@/lib/cms/cached";
import type { ImageRef, SeoPublicPage } from "@/lib/api/types";
import { getSiteSettings } from "@/lib/website/site-settings";
import { absoluteUrl, getSiteOrigin, isIndexingEnabled } from "./config";

// Used only when the CMS cannot be read. Title and description stay generic; indexing follows the environment gate.
const FALLBACK_TITLE = "Bimgrafx";
const FALLBACK_SITE_NAME = "Bimgrafx";

type PageRead = { status: "ok"; page: SeoPublicPage } | { status: "missing" } | { status: "unavailable" };

async function readPage(pageKey: string): Promise<PageRead> {
  try {
    const envelope = await getSeoPage(pageKey);
    return envelope ? { status: "ok", page: envelope.data } : { status: "missing" };
  } catch (error) {
    // Log the error type only: the message can contain a server address.
    console.error(`SEO read failed for "${pageKey}":`, error instanceof Error ? error.name : "unknown");
    return { status: "unavailable" };
  }
}

/** Turns an image from the API into an absolute URL, or null when it has no public address. */
function absoluteImage(image: ImageRef | null, origin: URL | null) {
  const url = image?.url ? absoluteUrl(image.url, origin) : null;
  if (!image || !url) return null;
  return { url, width: image.width ?? undefined, height: image.height ?? undefined, alt: image.altText ?? undefined };
}

/**
 * Metadata for a registered static page. Server-only: call it from generateMetadata().
 * Overrides come from the CMS, then code defaults, then global settings (resolved by the API).
 * Planned and unknown pages are marked noindex. An unreadable CMS only follows the environment gate.
 */
export async function getPageMetadata(pageKey: string): Promise<Metadata> {
  const origin = getSiteOrigin();
  const indexingOn = isIndexingEnabled();
  const [read, settings] = await Promise.all([readPage(pageKey), getSiteSettings()]);
  const siteName = settings?.siteName ?? FALLBACK_SITE_NAME;
  const verification = {
    google: settings?.googleSiteVerification ?? undefined,
    other: settings?.bingSiteVerification ? { "msvalidate.01": settings.bingSiteVerification } : undefined,
  };

  if (read.status !== "ok") {
    // A fallback must not be prerendered: an outage at build time would otherwise be stored as the page's metadata.
    if (read.status === "unavailable") await renderLiveOrFailBuild(`SEO for "${pageKey}"`);
    const indexable = read.status === "unavailable" && indexingOn;
    return {
      title: { absolute: FALLBACK_TITLE },
      robots: { index: indexable, follow: indexable },
      openGraph: { siteName, title: FALLBACK_TITLE, type: "website" },
      verification,
    };
  }

  const page = read.page;
  const index = indexingOn && page.robots.index;
  const follow = indexingOn && page.robots.follow;

  // A canonical override is used only when it points at this site. Anything else falls back to the page's own address.
  const ownCanonical = absoluteUrl(page.path, origin);
  const overrideCanonical = page.canonicalUrl && origin && new URL(page.canonicalUrl, origin).origin === origin.origin ? page.canonicalUrl : null;
  const canonical = overrideCanonical ?? ownCanonical ?? undefined;

  const ogImage = absoluteImage(page.openGraph.image, origin);
  const twitterImage = absoluteImage(page.twitter.image, origin);

  return {
    title: { absolute: page.title },
    description: page.description ?? undefined,
    alternates: canonical ? { canonical } : undefined,
    robots: { index, follow },
    openGraph: {
      type: "website",
      siteName,
      title: page.openGraph.title,
      description: page.openGraph.description ?? undefined,
      url: canonical,
      images: ogImage ? [ogImage] : undefined,
    },
    twitter: {
      card: page.twitter.cardType,
      title: page.twitter.title,
      description: page.twitter.description ?? undefined,
      images: twitterImage ? [twitterImage.url] : undefined,
    },
    verification,
  };
}
