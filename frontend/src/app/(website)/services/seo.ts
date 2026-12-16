// SEO identity of the Services overview. The key is stored in the database (page_seo.page_key): never rename it.
// Under development: noindex and excluded from the sitemap until approved (see lib/website/routes.ts).
export const pageSeo = {
  key: "services",
  name: "Services",
  title: "Services",
  description: null,
  indexable: false,
  follow: false,
};
