// SEO identity of the Projects listing. The key is stored in the database (page_seo.page_key): never rename it.
// Under development: noindex and excluded from the sitemap until approved (see lib/website/routes.ts).
export const pageSeo = {
  key: "portfolio",
  name: "Projects",
  title: "Projects",
  description: null,
  indexable: false,
  follow: false,
};
