import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { isProduction } from "../config/env";
import { ApiError } from "../utils/http";
import { log } from "../utils/logger";

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
}

/** Central error handler. Never exposes stack traces or SQL details in production. */
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) return;

  if (error instanceof ApiError) {
    return res.status(error.status).json({ success: false, message: error.message, errors: error.errors });
  }

  if (error instanceof multer.MulterError) {
    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: "A file is larger than the allowed size",
      LIMIT_FILE_COUNT: "Too many files in one upload",
      LIMIT_UNEXPECTED_FILE: "Unexpected upload field",
    };
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ success: false, message: messages[error.code] ?? "Upload failed", errors: [] });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ success: false, message: "Malformed JSON body", errors: [] });
  }

  if ((error as { type?: string })?.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large", errors: [] });
  }

  // Two saves can race past an application-level uniqueness check; the database index is the final word.
  if ((error as { code?: string })?.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ success: false, message: "That value is already in use. Choose another.", errors: [] });
  }

  log("error", "Unhandled error", {
    path: _req.path,
    method: _req.method,
    error: error instanceof Error ? { name: error.name, message: error.message, stack: isProduction ? undefined : error.stack } : String(error),
  });
  res.status(500).json({ success: false, message: "Something went wrong. Please try again.", errors: [] });
}
