import type { EventItem } from "./types";

// Source: reference "Events" page (https://bimgrafxv2.framer.website/events), measured at 1440px.
// Static content: the reference shows one event. No other event records are invented here.
export const eventsHero = {
  title: "Events",
  intro:
    "Delivering coordinated, efficient, and quality-driven project outcomes through integrated BIM workflows, strategic planning, and global collaboration.",
  ctaLabel: "Our Work",
  ctaHref: "/projects",
  image: "/assets/events/hero.webp",
} as const;

export const events: readonly EventItem[] = [
  {
    id: "aia-florida-2026",
    order: 1,
    title: "AIA Florida Event 2026!",
    image: "/assets/events/aia-florida-2026.webp",
    imageWidth: 2048,
    imageHeight: 1148,
    // The reference links "Read More" to /inner-events-page, which is not an approved route. Shown as text until it is.
    detailHref: null,
  },
];
