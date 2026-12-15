import type { Response } from "express";
import type { Pagination } from "./pagination";

export interface FieldError {
  field: string;
  message: string;
}

/** Expected error that is safe to show to the client. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: FieldError[] = [],
  ) {
    super(message);
  }
}

export function sendSuccess<T>(res: Response, data: T, message = "Operation completed successfully", status = 200) {
  return res.status(status).json({ success: true, message, data });
}

export function sendPaginated<T>(res: Response, data: T[], pagination: Pagination) {
  return res.status(200).json({ success: true, data, pagination });
}
