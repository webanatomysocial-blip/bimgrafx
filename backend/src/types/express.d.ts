import type { AuthContext } from "../models";

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth for authenticated routes. */
      auth?: AuthContext;
      /** Zod-validated input, set by validate(). Read through valid(). */
      validated?: { body?: unknown; query?: unknown; params?: unknown };
    }
  }
}

export {};
