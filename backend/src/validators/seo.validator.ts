import { z } from "zod";
import { absoluteUrl, nullableId, text } from "./common";

/** Page keys are lowercase slugs. The registry check (404 for unknown keys) happens in the service. */
export const pageKeyParams = z.object({
  pageKey: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/, "Invalid page key"),
});

const twitterCardType = z.enum(["summary", "summary_large_image"]);

/** Every field is optional so a PATCH changes only what it sends. null (or blank text) clears an override. */
const seoPageFields = {
  metaTitle: text(255),
  metaDescription: text(320),
  canonicalUrl: absoluteUrl,
  robotsIndex: z.boolean().nullish(),
  robotsFollow: z.boolean().nullish(),
  ogTitle: text(255),
  ogDescription: text(320),
  ogImageId: nullableId,
  twitterTitle: text(255),
  twitterDescription: text(320),
  twitterImageId: nullableId,
  twitterCardType: twitterCardType.nullish(),
};

/** expectedVersion is the version the editor loaded. The save is rejected if another session saved since. */
export const updateSeoPageSchema = z
  .object({
    expectedVersion: z.coerce.number().int().min(0),
    ...seoPageFields,
  })
  .partial()
  .extend({ expectedVersion: z.coerce.number().int().min(0) });

/** Reset needs the version as well, so a stale reset cannot wipe a newer edit. */
export const resetSeoPageQuery = z.object({
  expectedVersion: z.coerce.number().int().min(0),
});

export type UpdateSeoPageInput = z.infer<typeof updateSeoPageSchema>;
