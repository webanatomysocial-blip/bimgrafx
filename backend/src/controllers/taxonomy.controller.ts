import type { Request, Response } from "express";
import type { z } from "zod";
import { valid } from "../middleware/validate.middleware";
import * as taxonomy from "../services/taxonomy.service";
import { sendPaginated, sendSuccess } from "../utils/http";
import { idParams } from "../validators/common";
import { reassignQuery, taxonomyBody, taxonomyListQuery, taxonomyUpdate } from "../validators/admin.validator";
import { requestMeta } from "./auth.controller";

/** Shared CRUD handlers for blog categories, portfolio categories, tags and services. */
export function taxonomyHandlers(type: taxonomy.TaxonomyKind) {
  const id = (req: Request) => valid<z.infer<typeof idParams>>(req, "params").id;
  const ip = (req: Request) => requestMeta(req).ip;

  return {
    list: async (req: Request, res: Response) => {
      const result = await taxonomy.listTaxonomy(type, valid<z.infer<typeof taxonomyListQuery>>(req, "query"));
      sendPaginated(res, result.items, result.pagination);
    },
    create: async (req: Request, res: Response) => {
      const body = valid<z.infer<typeof taxonomyBody>>(req, "body");
      const item = await taxonomy.createTaxonomy(type, { name: body.name, slug: body.slug, displayOrder: body.displayOrder }, req.auth!, ip(req));
      sendSuccess(res, item, "Created", 201);
    },
    update: async (req: Request, res: Response) => {
      const body = valid<z.infer<typeof taxonomyUpdate>>(req, "body");
      const item = await taxonomy.updateTaxonomy(type, id(req), body, req.auth!, ip(req));
      sendSuccess(res, item, "Updated");
    },
    remove: async (req: Request, res: Response) => {
      const { reassignTo } = valid<z.infer<typeof reassignQuery>>(req, "query");
      await taxonomy.deleteTaxonomy(type, id(req), reassignTo, req.auth!, ip(req));
      sendSuccess(res, null, "Deleted");
    },
  };
}

export async function publicList(type: taxonomy.TaxonomyKind, _req: Request, res: Response) {
  sendSuccess(res, await taxonomy.listPublicTaxonomy(type), "Items retrieved");
}
