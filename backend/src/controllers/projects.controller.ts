import type { Request, Response } from "express";
import type { z } from "zod";
import { valid } from "../middleware/validate.middleware";
import * as projects from "../services/projects.service";
import { sendPaginated, sendSuccess } from "../utils/http";
import type { PublicProjectListQuery, ProjectListQuery, CreateProjectInput, UpdateProjectInput } from "../validators/projects.validator";
import { idParams, slugParams } from "../validators/common";
import { requestMeta } from "./auth.controller";

const id = (req: Request) => valid<z.infer<typeof idParams>>(req, "params").id;

export async function listPublic(req: Request, res: Response) {
  const result = await projects.listPublicProjects(valid<PublicProjectListQuery>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

/** HEAD /:slug. 200 when the project is publicly visible, 404 otherwise. No body. */
export async function existsPublic(req: Request, res: Response) {
  const { slug } = valid<z.infer<typeof slugParams>>(req, "params");
  res.status((await projects.publicProjectExists(slug)) ? 200 : 404).end();
}

export async function getPublic(req: Request, res: Response) {
  const { slug } = valid<z.infer<typeof slugParams>>(req, "params");
  sendSuccess(res, await projects.getPublicProject(slug), "Project retrieved");
}

export async function relatedPublic(req: Request, res: Response) {
  const { slug } = valid<z.infer<typeof slugParams>>(req, "params");
  const { limit } = valid<{ limit: number }>(req, "query");
  sendSuccess(res, await projects.getRelatedProjects(slug, limit), "Related projects");
}

export async function categoriesPublic(_req: Request, res: Response) {
  sendSuccess(res, await projects.listPublicProjectCategories(), "Portfolio categories");
}

export async function filtersPublic(_req: Request, res: Response) {
  sendSuccess(res, await projects.listPublicProjectFilters(), "Project filters");
}

export async function listAdmin(req: Request, res: Response) {
  const result = await projects.listAdminProjects(valid<ProjectListQuery>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

export async function getAdmin(req: Request, res: Response) {
  sendSuccess(res, await projects.getAdminProject(id(req)), "Project retrieved");
}

export async function create(req: Request, res: Response) {
  const project = await projects.createProject(valid<CreateProjectInput>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, project, "Project created", 201);
}

export async function update(req: Request, res: Response) {
  const project = await projects.updateProject(id(req), valid<UpdateProjectInput>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, project, "Project updated");
}

export async function remove(req: Request, res: Response) {
  await projects.deleteProject(id(req), req.auth!, requestMeta(req).ip);
  sendSuccess(res, null, "Project deleted");
}

export async function duplicate(req: Request, res: Response) {
  sendSuccess(res, await projects.duplicateProject(id(req), req.auth!, requestMeta(req).ip), "Project duplicated", 201);
}

export async function bulk(req: Request, res: Response) {
  const body = valid<{ ids: number[]; action: projects.ProjectBulkAction; confirmUnpublish?: boolean }>(req, "body");
  const result = await projects.bulkProjects(body.ids, body.action, req.auth!, requestMeta(req).ip, body.confirmUnpublish);
  sendSuccess(res, result, `${result.affected} project(s) updated`);
}

export async function reorder(req: Request, res: Response) {
  const body = valid<{ ids: number[] }>(req, "body");
  const result = await projects.reorderProjects(body.ids, req.auth!, requestMeta(req).ip);
  sendSuccess(res, result, "Order saved");
}
