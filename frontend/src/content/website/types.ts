/*
 * Types for static website content (team, FAQs, process, history, statistics, services, offices, copy).
 *
 * Blogs and portfolio projects are NOT here: they come from the CMS through src/lib/cms.
 *
 * Status: every value was copied from the Framer reference (captured 2026-12-15) and is PROVISIONAL
 * until the client confirms it. Entries with a `note` have a known conflict or gap.
 */

export interface NavItem {
  label: string;
  /** Null when the reference shows the item but no route is approved yet. Renders as text. */
  href: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** Location line shown under the role, as in the reference. */
  locations: string;
  /** Photo path under public/ or a media URL. Null until the client supplies photos. */
  photo: string | null;
  order: number;
  note?: string;
}

export interface Faq {
  id: string;
  order: number;
  question: string;
  answer: string;
}

export interface ProcessStep {
  id: string;
  /** Two-digit step number, as displayed. */
  number: string;
  title: string;
  summary: string;
  /** Short label in the accent colour under the summary. */
  subLabel: string;
  order: number;
}

export interface CompanyHistory {
  /** Year the company was founded. Null when the client has not confirmed it. */
  foundedYear: number | null;
  /** Years of BIM expertise, as stated in the About section. */
  yearsOfExpertise: number;
  headline: string;
  intro: string;
  note?: string;
}

export interface Statistic {
  id: string;
  value: number;
  /** Shown after the number, for example "+". */
  suffix: string;
  label: string;
  note?: string;
}

export interface Service {
  id: string;
  /** Two-digit number, as displayed. */
  number: string;
  /** Matches a service slug in the CMS where one exists. See note on services.ts. */
  slug: string;
  title: string;
  summary: string;
  capabilities: readonly string[];
  note?: string;
}

export interface Office {
  id: string;
  region: string;
  address: string;
  phone: string;
  email: string;
  /** Map link. Null because the reference's "Get directions" links point to the home page. */
  directionsUrl: string | null;
}

export interface SectionCopy {
  eyebrow: string;
  title: string;
  description?: string;
  /** Link or button label, when the section has one. */
  ctaLabel?: string;
  /** Link target. Null when the reference target is unknown. */
  ctaHref?: string | null;
  note?: string;
}

export interface EventItem {
  id: string;
  order: number;
  title: string;
  /** Local path under public/. */
  image: string;
  imageWidth: number;
  imageHeight: number;
  /** Null until an event detail page is approved. The reference "Read More" link has no approved target yet. */
  detailHref: string | null;
}
