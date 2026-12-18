import { homeClientCount } from "./company";
// Homepage content that is not a CMS record. Source: the reference homepage (https://bimgrafxv2.framer.website/version-2), measured at 1440px.

// About counters. Each value is the reference's homepage figure. The client count is shared with the hero (homeClientCount,
// provisional until confirmed; the About page says 25+). Projects, professionals and countries are shown as the homepage
// reference gives them (300+, 110+, 16+); the About page says 93+, 34+ and 5+, and the conflict is recorded in docs/PUBLIC-ASSETS.md.
export type HomeStatistic = { id: string; label: string; value: number | null; suffix: string; asset: string };

export const homeStatistics: readonly HomeStatistic[] = [
  { id: "clients", label: "Clients", value: homeClientCount, suffix: "+", asset: "/assets/home/about/stat-clients.webp" },
  { id: "projects", label: "Projects Completed", value: 300, suffix: "+", asset: "/assets/home/about/stat-projects.webp" },
  { id: "professionals", label: "Skilled Professionals", value: 110, suffix: "+", asset: "/assets/home/about/stat-professionals.webp" },
  { id: "countries", label: "Countries Served", value: 16, suffix: "+", asset: "/assets/home/about/stat-countries.webp" },
];

// The homepage shows one event, with its own date, category and location. The Events page (events.ts) titles the same
// exhibition "AIA Florida Event 2026!"; the homepage title is kept here and the difference is listed for confirmation.
export const homeEvent = {
  id: "aia-florida-exhibition-2026",
  title: "AIA Florida Exhibition 2026",
  // ISO date (UTC). The tabs and the "Past event" label compare it with today's date.
  date: "2026-07-17",
  category: "Exhibition · USA",
  description:
    "An industry platform for showcasing BIM, digital construction education, and AEC automation solutions alongside AEC Šāstra and Inovaech.",
  location: "Gaylord Palms Resort, Kissimmee, Florida",
  flag: "🇺🇸",
  // The reference exhibition photograph (Framer, 1290 x 860). The AIA flyer stays on the Events page.
  image: "/assets/home/events/exhibition.webp",
  imageWidth: 1290,
  imageHeight: 860,
  instagramLabel: "Follow us on Instagram",
} as const;

// The homepage shows the four confirmed service areas (numbers 01 to 04 in services-overview.ts).
export const homeServiceNumbers = ["01", "02", "03", "04"] as const;

// The pinned photographic reveal after the Featured Projects carousel. It is permanent homepage content (the reference shows
// it whether or not projects are published), so it is configured here rather than taken from the portfolio CMS.
export const homeShowcase = {
  image: "/assets/home/featured/mosque-dubai.webp",
  width: 1672,
  height: 941,
  alt: "Mosque in Dubai, photographed from the front",
  tag: "MOSQUE - DUBAI",
} as const;

// "Why BimgrafX" (the reference's "Our Advantage" block, after What We Do and before How We Work). The reference's lead
// starts with a "Lorem ipsum" placeholder fragment and its cards 02 to 04 carry template copy (Framer, Webflow, Lighthouse).
// Neither is published. The lead uses the approved services intro; each card uses an approved BimgrafX sentence that is
// already on the site (section-copy.ts, process.ts, faqs.ts). Card 01 keeps the reference's own wording. Titles follow the
// brief. The "decade" in card 01 matches the "10 years" heading and is provisional with it.
export const whyCopy = {
  eyebrow: "Our Advantage",
  title: "Why BimgrafX",
  description:
    "From design to construction and beyond, BimgrafX delivers integrated BIM, digital engineering, and technology-driven solutions across the entire building lifecycle.",
} as const;

export const whyCards = [
  {
    id: "experience",
    number: "01",
    category: "Experience",
    title: "Proven Expertise",
    description:
      "With a decade of BIM delivery experience, we bring technical knowledge and multidisciplinary expertise to projects of varying scale and complexity.",
  },
  {
    id: "technology",
    number: "02",
    category: "Technology",
    title: "Digital Innovation",
    description:
      "We connect architecture, engineering, and technology to simplify complex projects and create smarter, more efficient built environments.",
  },
  {
    id: "quality",
    number: "03",
    category: "Quality",
    title: "Commitment to Quality",
    description:
      "We deliver quality-checked models, documentation, and digital assets ready for the next project stage.",
  },
  {
    id: "global-reach",
    number: "04",
    category: "Global Reach",
    title: "Global Delivery",
    description:
      "We collaborate with project teams remotely through digital workflows, enabling seamless coordination across different locations.",
  },
] as const;
