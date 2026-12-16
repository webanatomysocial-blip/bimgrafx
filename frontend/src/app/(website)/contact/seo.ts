// SEO identity of the Contact page. The key is stored in the database (page_seo.page_key): never rename it.
// Under development: noindex and excluded from the sitemap until approved (see lib/website/routes.ts).
export const pageSeo = {
  key: "contact",
  name: "Contact us",
  title: "Contact us",
  description: null,
  indexable: false,
  follow: false,
};
