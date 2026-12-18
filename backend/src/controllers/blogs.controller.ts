import type { Request, Response } from "express";
import { sendPaginated, sendSuccess } from "../utils/http";
import { valid } from "../middleware/validate.middleware";
import { requestMeta } from "./auth.controller";
import * as blogs from "../services/blogs.service";
import type { BlogListQuery, CreateBlogInput, PublicBlogListQuery, UpdateBlogInput } from "../validators/blogs.validator";
import { idParams, slugParams } from "../validators/common";
import type { z } from "zod";

const id = (req: Request) => valid<z.infer<typeof idParams>>(req, "params").id;

// Public
export async function listPublic(req: Request, res: Response) {
  const result = await blogs.listPublicBlogs(valid<PublicBlogListQuery>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

/** HEAD /:slug. 200 when the blog is publicly visible, 404 otherwise. No body. */
export async function existsPublic(req: Request, res: Response) {
  const { slug } = valid<z.infer<typeof slugParams>>(req, "params");
  res.status((await blogs.publicBlogExists(slug)) ? 200 : 404).end();
}

export async function getPublic(req: Request, res: Response) {
  const { slug } = valid<z.infer<typeof slugParams>>(req, "params");
  sendSuccess(res, await blogs.getPublicBlog(slug), "Blog retrieved");
}

export async function relatedPublic(req: Request, res: Response) {
  const { slug } = valid<z.infer<typeof slugParams>>(req, "params");
  const { limit } = valid<{ limit: number }>(req, "query");
  sendSuccess(res, await blogs.getRelatedBlogs(slug, limit), "Related blogs");
}

export async function categoriesPublic(_req: Request, res: Response) {
  sendSuccess(res, await blogs.listPublicBlogCategories(), "Blog categories");
}

// Admin
export async function listAdmin(req: Request, res: Response) {
  const result = await blogs.listAdminBlogs(valid<BlogListQuery>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

export async function getAdmin(req: Request, res: Response) {
  sendSuccess(res, await blogs.getAdminBlog(id(req)), "Blog retrieved");
}

export async function create(req: Request, res: Response) {
  const blog = await blogs.createBlog(valid<CreateBlogInput>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, blog, "Blog created", 201);
}

export async function update(req: Request, res: Response) {
  const blog = await blogs.updateBlog(id(req), valid<UpdateBlogInput>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, blog, "Blog updated");
}

export async function remove(req: Request, res: Response) {
  await blogs.deleteBlog(id(req), req.auth!, requestMeta(req).ip);
  sendSuccess(res, null, "Blog deleted");
}

export async function duplicate(req: Request, res: Response) {
  const blog = await blogs.duplicateBlog(id(req), req.auth!, requestMeta(req).ip);
  sendSuccess(res, blog, "Blog duplicated", 201);
}

export async function bulk(req: Request, res: Response) {
  const body = valid<{ ids: number[]; action: blogs.BlogBulkAction; confirmUnpublish?: boolean }>(req, "body");
  const result = await blogs.bulkBlogs(body.ids, body.action, req.auth!, requestMeta(req).ip, body.confirmUnpublish);
  sendSuccess(res, result, `${result.affected} blog(s) updated`);
}
