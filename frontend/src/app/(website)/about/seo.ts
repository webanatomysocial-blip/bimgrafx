// SEO identity of the About page. The key is stored in the database (page_seo.page_key): never rename it.
// Under development: noindex and excluded from the sitemap until approved (see lib/website/routes.ts).
export const pageSeo = {
  key: "about",
  name: "About us",
  title: "About us",
  description: null,
  indexable: false,
  follow: false,
};
