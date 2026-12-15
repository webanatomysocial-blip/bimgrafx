import { Router } from "express";
import { publicList } from "../controllers/taxonomy.controller";
import { taxonomyAdminRouter } from "./taxonomy.routes";

/** Public: all services in display order (name, slug). */
export const publicServiceRoutes = Router();
publicServiceRoutes.get("/", (req, res) => publicList("service", req, res));

/** Admin: services are managed only by administrators. */
export const adminServiceRoutes = taxonomyAdminRouter("service", "services:manage", "services:manage");
