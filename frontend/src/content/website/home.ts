// Homepage content that is not a CMS record. Source: the reference homepage (https://bimgrafxv2.framer.website/version-2), measured at 1440px.

// About counters. Each value is the reference's homepage figure. Two are disputed and must be confirmed by the client:
// - Clients: the homepage reference says 80+, the About page says 25+, and the hero's client count is provisional too.
//   The value is withheld (null), so the tile shows the label only and no client figure is presented as confirmed.
// - Projects, professionals and countries: the homepage says 300+, 110+ and 16+, the About page says 93+, 34+ and 5+.
//   They are shown as the homepage reference gives them, and the conflict is recorded in docs/PUBLIC-ASSETS.md.
export type HomeStatistic = { id: string; label: string; value: number | null; suffix: string; asset: string };

export const homeStatistics: readonly HomeStatistic[] = [
  { id: "clients", label: "Clients", value: null, suffix: "+", asset: "/assets/home/about/stat-clients.webp" },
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
  image: "/assets/events/aia-florida-2026.webp",
  imageWidth: 2048,
  imageHeight: 1148,
  instagramLabel: "Follow us on Instagram",
} as const;

// The homepage shows the four confirmed service areas (numbers 01 to 04 in services-overview.ts).
export const homeServiceNumbers = ["01", "02", "03", "04"] as const;
