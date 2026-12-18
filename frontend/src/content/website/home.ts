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
