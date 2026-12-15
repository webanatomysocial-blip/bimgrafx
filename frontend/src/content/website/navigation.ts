import type { NavItem } from "./types";

/**
 * Header and footer navigation. Taken from the reference's footer "Explore" list.
 * Routes other than "/" are not built yet, so they return 404 until their phase.
 * /portfolio is an assumption (the reference's link pointed to "./").
 */
export const siteNavigation: readonly NavItem[] = [
  { label: "About us", href: "/about" },
  { label: "Our Portfolio", href: "/portfolio" },
  { label: "Services", href: "/what-we-offer" },
  { label: "Insights", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

/** Footer list of building types from the reference ("Our Edge"). Not linked yet. */
export const footerBuildingTypes: readonly string[] = [
  "Aviation",
  "Commercial",
  "Education",
  "Healthcare",
  "Hospitality",
  "Industrial",
  "Mixed Use",
  "Residential",
  "Retail",
];

/**
 * Footer service links from the reference. Social links are not here: they belong in the CMS
 * settings (socialLinks). The reference's YouTube and Facebook links pointed to behance.net,
 * which looks like a placeholder, so they are not copied.
 */
export const footerServiceLinks: readonly NavItem[] = [
  { label: "BIM Services & Visualization", href: "/what-we-offer" },
  { label: "Design & PMC", href: "/what-we-offer" },
  { label: "Academy", href: "/blog" },
  { label: "Automation", href: "/what-we-offer" },
];
