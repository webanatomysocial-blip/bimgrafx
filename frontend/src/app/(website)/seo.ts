// SEO identity of the homepage. The key is stored in the database (page_seo.page_key): never rename it.
// Route files cannot export extra names, so this lives beside page.tsx. scripts/sync-public-pages.mjs reads it.
export const pageSeo = {
  key: "home",
  name: "Homepage",
  title: "Bimgrafx",
  description: "Delivering BIM, digital engineering, and visualization solutions across the entire building lifecycle.",
  indexable: true,
  follow: true,
};
