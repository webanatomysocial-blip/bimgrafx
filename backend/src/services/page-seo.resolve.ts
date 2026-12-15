import type { StaticPageDefinition } from "../config/static-pages";

/** Image shape used by the public API. Only public images appear here; see mapImage() in media.service. */
export interface SeoImage {
  id: number;
  url: string | null;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export type TwitterCardType = "summary" | "summary_large_image";

/** Editor overrides. null means "not set": the resolver falls back to the next level. */
export interface PageSeoOverride {
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  robotsIndex: boolean | null;
  robotsFollow: boolean | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: SeoImage | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage: SeoImage | null;
  twitterCardType: TwitterCardType | null;
}

/** Site-wide values from the settings module. */
export interface SeoGlobals {
  siteName: string;
  defaultSeoTitle: string | null;
  defaultSeoDescription: string | null;
  defaultSocialImage: SeoImage | null;
}

export interface ResolvedPageSeo {
  title: string;
  description: string | null;
  canonicalUrl: string | null;
  robots: { index: boolean; follow: boolean };
  openGraph: { title: string; description: string | null; image: SeoImage | null };
  twitter: { title: string; description: string | null; image: SeoImage | null; cardType: TwitterCardType };
}

const nonBlank = (value: string | null | undefined): string | null => {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

/**
 * Fallback order, one level per field:
 *   editor override -> code default for the page -> global SEO setting -> site name.
 * Social fields fall back to the resolved page value before the global social image.
 * Pure: no database or network access, so it is unit tested directly.
 */
export function resolvePageSeo(page: StaticPageDefinition, override: PageSeoOverride, globals: SeoGlobals): ResolvedPageSeo {
  const title = nonBlank(override.metaTitle) ?? nonBlank(page.defaults.title) ?? nonBlank(globals.defaultSeoTitle) ?? globals.siteName;
  const description = nonBlank(override.metaDescription) ?? nonBlank(page.defaults.description) ?? nonBlank(globals.defaultSeoDescription);

  const ogTitle = nonBlank(override.ogTitle) ?? title;
  const ogDescription = nonBlank(override.ogDescription) ?? description;
  const ogImage = override.ogImage ?? globals.defaultSocialImage;

  const twitterTitle = nonBlank(override.twitterTitle) ?? ogTitle;
  const twitterDescription = nonBlank(override.twitterDescription) ?? ogDescription;
  const twitterImage = override.twitterImage ?? ogImage;
  const cardType = override.twitterCardType ?? (twitterImage ? "summary_large_image" : "summary");

  return {
    title,
    description,
    canonicalUrl: nonBlank(override.canonicalUrl),
    robots: {
      index: override.robotsIndex ?? page.defaults.indexable,
      follow: override.robotsFollow ?? page.defaults.follow,
    },
    openGraph: { title: ogTitle, description: ogDescription, image: ogImage },
    twitter: { title: twitterTitle, description: twitterDescription, image: twitterImage, cardType },
  };
}

export const EMPTY_OVERRIDE: PageSeoOverride = {
  metaTitle: null,
  metaDescription: null,
  canonicalUrl: null,
  robotsIndex: null,
  robotsFollow: null,
  ogTitle: null,
  ogDescription: null,
  ogImage: null,
  twitterTitle: null,
  twitterDescription: null,
  twitterImage: null,
  twitterCardType: null,
};

/** True when the override has no value in any field, so the row can be removed. */
export function isEmptyOverride(override: PageSeoOverride): boolean {
  return Object.values(override).every((value) => value === null);
}
