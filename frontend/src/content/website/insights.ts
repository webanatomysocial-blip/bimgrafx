// Static copy for the Insights pages (reference: https://bimgrafxv2.framer.website/blog, measured at 1440px).
// Article titles, dates, covers and text come from the CMS. Nothing here is an article.
export const insightsHero = {
  title: "Insights",
  intro: "Thoughts on design, materials, and the ideas behind our projects and what we're learning along the way.",
  ctaLabel: "Our Work",
  ctaHref: "/projects",
  image: "/assets/insights/hero.webp",
} as const;

export const insightsList = {
  title: "Insights",
  intro: "Thoughts on design, materials, and the ideas behind our projects and what we're learning along the way.",
  empty: "No articles have been published yet.",
  unavailable: "Articles could not be loaded right now. Please try again in a moment.",
  retry: "Try again",
  defaultPageSize: 6,
} as const;

export const insightDetail = {
  dateLabel: "Date",
  timeLabel: "Time",
  categoryLabel: "Category",
  tagsLabel: "Tags",
  readingTime: (minutes: number) => `${minutes} min read`,
  relatedTitle: "More Articles",
  relatedLink: "All articles",
  relatedHref: "/insights",
} as const;
