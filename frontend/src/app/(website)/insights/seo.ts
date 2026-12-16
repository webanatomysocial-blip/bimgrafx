// SEO identity of the Insights listing. The key is stored in the database (page_seo.page_key): never rename it.
// Under development: noindex and excluded from the sitemap until approved (see lib/website/routes.ts).
export const pageSeo = {
  key: "blog",
  name: "Insights",
  title: "Insights",
  description: null,
  indexable: false,
  follow: false,
};
