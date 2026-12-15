import { Router } from "express";
import { changePassword, login, logout, me, updateProfile } from "../controllers/auth.controller";
import { requireAuth, requireCsrf } from "../middleware/auth.middleware";
import { loginRateLimiter } from "../middleware/rate-limit.middleware";
import { validate } from "../middleware/validate.middleware";
import { loginSchema, passwordSchema, profileSchema } from "../validators/auth.validator";

export const authRoutes = Router();

authRoutes.post("/login", loginRateLimiter, validate(loginSchema, "body"), login);
authRoutes.post("/logout", requireAuth, requireCsrf, logout);
authRoutes.get("/me", requireAuth, me);
authRoutes.patch("/profile", requireAuth, requireCsrf, validate(profileSchema, "body"), updateProfile);
authRoutes.patch("/password", requireAuth, requireCsrf, validate(passwordSchema, "body"), changePassword);
