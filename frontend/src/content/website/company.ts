import type { CompanyHistory, Statistic } from "./types";

// Source: reference "About" section, the hero, and the team copy.
export const companyHistory: CompanyHistory = {
  foundedYear: 1997,
  yearsOfExpertise: 10,
  headline: "10 years of BIM expertise. One integrated vision.",
  intro:
    "We connect architecture, engineering, and technology to simplify complex projects and create smarter, more efficient built environments.",
  note:
    "Conflict to confirm: the team copy says 'since 1997' and the About copy says '10 years of BIM expertise'. The reference also shows a '10th Year of BimgrafX' badge. Confirm the founding year and the wording before launch.",
};

// The one client count used on the homepage (hero and About tile). The Framer homepage shows 80+; the About page shows 25+.
// The homepage value is used here until the client confirms it. Change it in this one place.
export const homeClientCount = 80;

// Hero statistic. The hero and the homepage About tile read the same value (homeClientCount).
export const heroStatistic: Statistic = {
  id: "hero-clients",
  value: homeClientCount,
  suffix: "+",
  label: "Clients trust us to shape their dreams.",
  note: "Conflict to confirm: the homepage says 80+ clients, the About page says 25+ clients.",
};

// About section counters, in the reference's order.
export const aboutStatistics: readonly Statistic[] = [
  { id: "clients", value: 25, suffix: "+", label: "Clients" },
  { id: "projects", value: 93, suffix: "+", label: "Projects Completed" },
  { id: "professionals", value: 34, suffix: "+", label: "Skilled Professionals" },
  { id: "countries", value: 5, suffix: "+", label: "Countries Served" },
];
