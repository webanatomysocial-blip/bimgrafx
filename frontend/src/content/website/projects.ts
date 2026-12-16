// Projects listing and detail copy. Project records come from the portfolio CMS; only the page text lives here.
// The hero and intro text are the approved Framer copy. The filter groups map to CMS fields: Region is the project country,
// Industry is the project category and Discipline is the project service.
export const projectsHero = {
  title: "Portfolio",
  intro: "Delivering coordinated, efficient, and quality-driven project outcomes through integrated BIM workflows, strategic planning, and global collaboration.",
  ctaLabel: "Start a Project",
  ctaHref: "/contact",
  image: "/assets/projects/hero.webp",
};

export const projectsList = {
  title: "Selected Projects",
  intro: "From concept to construction and beyond, we deliver integrated BIM, digital engineering, and automation solutions.",
  filtersTitle: "Filter Projects",
  clearLabel: "Clear All",
  applyLabel: "Apply Filters",
  allLabel: "All",
  groups: { country: "Region", category: "Industry", service: "Discipline" },
  empty: "No projects match these filters.",
  unavailable: "Projects could not be loaded right now. Please try again in a moment.",
  retry: "Try again",
  defaultPageSize: 6,
};

export const projectDetail = {
  overviewLabel: "Overview",
  metaLabels: { client: "Client", location: "Location", country: "Country", year: "Year", area: "Area", services: "Services" },
  relatedTitle: "More Projects",
  relatedLink: "All projects",
  relatedHref: "/projects",
  relatedCount: 2,
};
