import { taxonomyAdminRouter } from "./taxonomy.routes";

/** Admin: blog categories, portfolio categories and tags. */
export const adminBlogCategoryRoutes = taxonomyAdminRouter("blog-category", "taxonomy:write", "taxonomy:delete");
export const adminProjectCategoryRoutes = taxonomyAdminRouter("project-category", "taxonomy:write", "taxonomy:delete");
export const adminTagRoutes = taxonomyAdminRouter("tag", "taxonomy:write", "taxonomy:delete");
