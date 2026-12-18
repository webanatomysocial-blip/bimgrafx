import { liveHref } from "@/lib/website/routes";
import type { NavItem } from "./types";

/*
 * Global navigation, taken from the Framer reference's "Menu" panel and footer.
 *
 * Routes come only from the approved route plan (docs/PUBLIC-FRONTEND-PLAN.md) and the reference.
 * An href of null means the reference shows the item but no route is approved yet. Such items render
 * as plain text, not links. liveHref() gives null until the page exists in the manifest, so no link leads to a 404. Do not invent routes here; add the route when the page is approved.
 * Paths follow the adopted canonical structure in docs/PUBLIC-ROUTES.md. Labels are independent of paths.
 */

const home: NavItem = { label: "Home", href: "/" };
const whoWeAre: NavItem = { label: "Who we are", href: liveHref("/about") };
const whatWeOffer: NavItem = { label: "What we offer", href: liveHref("/services") };
const projectDelivery: NavItem = { label: "Project Delivery", href: liveHref("/project-delivery") };
const portfolio: NavItem = { label: "Portfolio", href: liveHref("/projects") };
const events: NavItem = { label: "Events", href: liveHref("/events") };
const contact: NavItem = { label: "Contact", href: liveHref("/contact") };
const blogs: NavItem = { label: "Blogs", href: liveHref("/insights") };
const careers: NavItem = { label: "Careers", href: liveHref("/careers") };
const design: NavItem = { label: "Design", href: null };
const academy: NavItem = { label: "Academy", href: null };
const automation: NavItem = { label: "Automation", href: null };

/** Menu panel, 1200px and up: two columns, as in the reference. */
export const menuColumns: readonly (readonly NavItem[])[] = [
  [home, whoWeAre, whatWeOffer, projectDelivery, portfolio, events, contact],
  [blogs, careers, design, academy, automation],
];

/** Menu panel, below 1200px: one column, in the reference's order. */
export const menuList: readonly NavItem[] = [
  home,
  whoWeAre,
  whatWeOffer,
  projectDelivery,
  portfolio,
  blogs,
  events,
  contact,
  careers,
  design,
  academy,
  automation,
];

/** Footer legal row. The pages are planned: until approved, the labels are text. */
export const footerLegalLinks: readonly NavItem[] = [
  { label: "Privacy Policy", href: liveHref("/privacy-policy") },
  { label: "Terms of use", href: liveHref("/terms-of-use") },
];

/** Footer "Explore" list. */
export const siteNavigation: readonly NavItem[] = [
  { label: "About us", href: liveHref("/about") },
  { label: "Our Portfolio", href: liveHref("/projects") },
  { label: "Services", href: liveHref("/services") },
  { label: "Insights", href: liveHref("/insights") },
  { label: "Contact", href: liveHref("/contact") },
];

/** Footer "Disciplines" list (reference). Not linked: no discipline pages are approved. */
export const footerDisciplines: readonly string[] = [
  "Architecture",
  "Interior Design",
  "MEP",
  "Structure",
  "Visualization",
  "AV/IT",
  "Landscape",
];

/** Footer "Our Edge" list of building types. Not linked: no building-type pages are approved. */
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
 * Footer service row from the reference. Social links are not here: they come from the CMS settings
 * (socialLinks). The reference's YouTube and Facebook links pointed to behance.net, which looks like a placeholder.
 */
export const footerServiceLinks: readonly NavItem[] = [
  { label: "BIM Services & Visualization", href: liveHref("/services") },
  { label: "Design & PMC", href: null },
  { label: "Academy", href: null },
  { label: "Automation", href: liveHref("/services") },
];
