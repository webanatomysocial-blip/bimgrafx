import type { SectionCopy } from "./types";

/*
 * Section headings, lead text and link labels for the homepage. Static, from the reference.
 * Blog and project lists are NOT here: their headings are static but their items come from the CMS.
 * Link targets are the reference's routes. Null means the reference pointed at "./" (unknown).
 */

export const heroCopy = {
  subtitle:
    "Delivering BIM, digital engineering, and visualization solutions across the entire building lifecycle.",
  ctaLabel: "Start a Project",
  ctaHref: "/contact",
} as const;

export const aboutCopy: SectionCopy = {
  eyebrow: "About",
  title: "10 years of BIM expertise. One integrated vision.",
  description:
    "We connect architecture, engineering, and technology to simplify complex projects and create smarter, more efficient built environments.",
  ctaLabel: "More about us",
  ctaHref: "/about",
};

export const eventsCopy: SectionCopy = {
  eyebrow: "Events",
  title: "Beyond the Blueprint.",
  description:
    "Discover our industry engagements, upcoming events, and global collaborations shaping the future of BIM and digital construction.",
  note: "Event records are not modelled yet (see docs/PUBLIC-FRONTEND-PLAN.md).",
};

export const featuredProjectsCopy: SectionCopy = {
  eyebrow: "Portfolio",
  title: "Featured Projects",
  ctaLabel: "View More Projects",
  ctaHref: "/projects",
  note: "The reference has no eyebrow above 'Featured Projects'. Empty eyebrow kept out of the data.",
};

export const servicesCopy: SectionCopy = {
  eyebrow: "Services",
  title: "What We Do",
  description:
    "From design to construction and beyond, BimgrafX delivers integrated BIM, digital engineering, and technology-driven solutions across the entire building lifecycle.",
  ctaLabel: "View all services",
  ctaHref: "/services",
};

// The filled button under the last service on the homepage (reference "View All Services", one line below the photos).
export const servicesEndCtaLabel = "View All Services";

export const processCopy: SectionCopy = {
  eyebrow: "Process",
  title: "How We Work",
  description:
    "A clear, considered path from first conversation to finished, so you always know what's happening, and why.",
  ctaLabel: "Get in Touch",
  ctaHref: "/contact",
};

export const teamCopy: SectionCopy = {
  eyebrow: "Team",
  title: "Our Leaders",
  ctaLabel: "View the team",
  ctaHref: "/about#team",
};

export const faqCopy: SectionCopy = {
  eyebrow: "FAQ",
  title: "Common Questions",
  ctaLabel: "Ask a question",
  ctaHref: null,
};

export const careersCopy: SectionCopy & { body: string } = {
  eyebrow: "Careers",
  title: "Join Our Team",
  body:
    "At Bimgrafx, we’re always looking for passionate, talented individuals to help us shape the future of the industry. If you’re driven by innovation, creativity, and making an impact, we want to hear from you.",
  ctaLabel: "Join us",
  ctaHref: null,
  note: "The reference text reads 'At , we're always looking ... future of  industry' with the words missing (likely a Framer variable). 'Bimgrafx' and 'the industry' are filled in here. Confirm the wording.",
};

export const blogCopy: SectionCopy = {
  eyebrow: "Blog",
  title: "Latest Articles",
  description:
    "Expert perspectives on BIM, digital construction, and how we deliver smarter, more efficient project outcomes.",
  ctaLabel: "All articles",
  ctaHref: "/insights",
};

export const officesCopy: SectionCopy = {
  eyebrow: "Offices",
  title: "Offices",
};

/** Header badge from the reference. Provisional: it repeats the "10 years" claim that conflicts with "since 1997". */
export const headerCopy = {
  badge: "10th Year of BimgrafX",
  note: "Shown at 1200px and up. Confirm the wording with the client.",
  // Caption on the menu photo. The reference shows "© 2014 - 2026"; the 2014 start is not used because the founding year is unresolved.
  photoCaption: "© 2026 BimgrafX.India",
} as const;

export const footerCopy = {
  headline: "Open to new projects and collaboration.", // sentence case, as in the reference DOM
  ctaLabel: "Get in Touch",
  ctaHref: "/contact",
  copyrightHolder: "BimgrafX.India", // reference wording; the year is generated at render time
  note:
    "The reference has a newsletter field (Email address, Subscribe, privacy note). No backend exists for it, so it is not built. The reference's 'Designed by' credit is not copied.",
} as const;
