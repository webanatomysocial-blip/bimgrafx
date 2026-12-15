import { Router } from "express";
import { getPublicSettingsHandler } from "../controllers/admin.controller";
import { requireAuth, requireCsrf } from "../middleware/auth.middleware";
import { db } from "../config/database";
import { authRoutes } from "./auth.routes";
import { publicBlogRoutes, adminBlogRoutes } from "./blogs.routes";
import { publicProjectRoutes, adminProjectRoutes } from "./projects.routes";
import { adminMediaRoutes } from "./media.routes";
import { adminBlogCategoryRoutes, adminProjectCategoryRoutes, adminTagRoutes } from "./categories.routes";
import { publicServiceRoutes, adminServiceRoutes } from "./services.routes";
import { publicSeoRoutes, adminSeoRoutes } from "./seo.routes";
import { adminActivityRoutes, adminAuthorRoutes, adminDashboardRoutes, adminSettingsRoutes, adminUserRoutes } from "./admin.routes";

export const apiRouter = Router();

apiRouter.get("/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    res.status(200).json({ success: true, server: "running", database: "connected" });
  } catch {
    res.status(503).json({ success: false, server: "running", database: "disconnected" });
  }
});

apiRouter.use("/auth", authRoutes);
apiRouter.get("/settings", getPublicSettingsHandler);
apiRouter.use("/blogs", publicBlogRoutes);
apiRouter.use("/projects", publicProjectRoutes);
apiRouter.use("/services", publicServiceRoutes);
apiRouter.use("/seo", publicSeoRoutes);

// Everything under /admin requires a valid session and a CSRF token for state-changing requests.
const admin = Router();
admin.use(requireAuth, requireCsrf);
admin.use("/dashboard", adminDashboardRoutes);
admin.use("/blogs", adminBlogRoutes);
admin.use("/projects", adminProjectRoutes);
admin.use("/media", adminMediaRoutes);
admin.use("/blog-categories", adminBlogCategoryRoutes);
admin.use("/project-categories", adminProjectCategoryRoutes);
admin.use("/tags", adminTagRoutes);
admin.use("/services", adminServiceRoutes);
admin.use("/authors", adminAuthorRoutes);
admin.use("/users", adminUserRoutes);
admin.use("/settings", adminSettingsRoutes);
admin.use("/activity", adminActivityRoutes);
admin.use("/seo", adminSeoRoutes);
apiRouter.use("/admin", admin);
