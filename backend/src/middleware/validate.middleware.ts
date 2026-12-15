import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { ApiError, type FieldError } from "../utils/http";

type Part = "body" | "query" | "params";

export function formatIssues(error: z.ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
}

/** Validates one part of the request. Failures return 422 with field-level errors. */
export function validate(schema: z.ZodType, part: Part) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      return next(new ApiError(422, "Validation failed", formatIssues(result.error)));
    }
    req.validated = { ...req.validated, [part]: result.data };
    next();
  };
}

/** Reads validated input. Only call after validate() has run for that part. */
export function valid<T>(req: Request, part: Part): T {
  const value = req.validated?.[part];
  if (value === undefined) throw new Error(`Input "${part}" was not validated`);
  return value as T;
}
