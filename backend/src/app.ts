import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env, uploadRoot } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { originGuard } from "./middleware/auth.middleware";
import { uploadAccess } from "./middleware/upload-access.middleware";
import { adminApiRateLimiter, publicReadRateLimiter } from "./middleware/rate-limit.middleware";
import { apiRouter } from "./routes";

export function createApp() {
  const app = express();
  app.set("trust proxy", env.TRUST_PROXY);

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
  app.use(express.json({ limit: "3mb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));
  app.use(cookieParser());

  // Public reads and admin/auth traffic have separate limits. Login keeps its own strict limiter on its route.
  app.use("/api", publicReadRateLimiter);
  app.use("/api", adminApiRateLimiter);
  app.use("/api", originGuard);

  // Uploads are gated by uploadAccess: originals, documents and videos are never served from here, and images
  // are served only when they are visible to the requester. Caching is set by the guard.
  app.use("/uploads", uploadAccess, express.static(uploadRoot, { dotfiles: "deny", index: false, cacheControl: false }));

  app.use("/api", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
