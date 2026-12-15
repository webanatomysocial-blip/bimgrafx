// Typed JSON-LD builders. Only approved business data goes in: no reviews, ratings, client counts or founding dates.

export interface Organization {
  "@context": "https://schema.org";
  "@type": "Organization";
  name: string;
  url: string;
  description?: string;
  email?: string;
  telephone?: string;
  address?: { "@type": "PostalAddress"; streetAddress: string };
  sameAs?: string[];
}

export interface WebSite {
  "@context": "https://schema.org";
  "@type": "WebSite";
  name: string;
  url: string;
  description?: string;
}

export interface BreadcrumbList {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: { "@type": "ListItem"; position: number; name: string; item: string }[];
}

export interface Service {
  "@context": "https://schema.org";
  "@type": "Service";
  name: string;
  description?: string;
  url: string;
  provider: { "@type": "Organization"; name: string; url: string };
}

export interface Article {
  "@context": "https://schema.org";
  "@type": "Article" | "BlogPosting";
  headline: string;
  description?: string;
  url: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  author: { "@type": "Organization"; name: string };
  publisher: { "@type": "Organization"; name: string; url: string };
}

export interface SiteSchemaInput {
  name: string;
  url: string;
  description?: string | null;
  email?: string | null;
  telephone?: string | null;
  officeAddress?: string | null;
  sameAs?: string[];
}

export function organizationSchema(input: SiteSchemaInput): Organization {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    url: input.url,
    description: input.description ?? undefined,
    email: input.email ?? undefined,
    telephone: input.telephone ?? undefined,
    address: input.officeAddress ? { "@type": "PostalAddress", streetAddress: input.officeAddress } : undefined,
    sameAs: input.sameAs?.length ? input.sameAs : undefined,
  };
}

export function websiteSchema(input: SiteSchemaInput): WebSite {
  return { "@context": "https://schema.org", "@type": "WebSite", name: input.name, url: input.url, description: input.description ?? undefined };
}

export function breadcrumbSchema(items: { name: string; url: string }[]): BreadcrumbList {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: item.url })),
  };
}

export function serviceSchema(input: { name: string; description?: string; url: string; provider: { name: string; url: string } }): Service {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    url: input.url,
    provider: { "@type": "Organization", ...input.provider },
  };
}

export function articleSchema(input: {
  type: "Article" | "BlogPosting";
  headline: string;
  description?: string;
  url: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  authorName: string;
  publisher: { name: string; url: string };
}): Article {
  return {
    "@context": "https://schema.org",
    "@type": input.type,
    headline: input.headline,
    description: input.description,
    url: input.url,
    image: input.image,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: { "@type": "Organization", name: input.authorName },
    publisher: { "@type": "Organization", ...input.publisher },
  };
}

/** JSON safe to place inside a script tag: angle brackets, ampersands and line separators are escaped. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
