import { ApiError } from "./http";

/** Bulk actions that take published content off the public website. */
export const REMOVING_BULK_ACTIONS = ["unpublish", "archive"] as const;

const UNPUBLISH_MESSAGE = "Confirm before removing published content";
const UNPUBLISH_DETAIL = "Moving published content to draft or archive removes it from the public website. Confirm the change to continue.";

/** A single save may not take published content off the site unless the client confirms it. */
export function requireUnpublishConfirmation(currentStatus: string, nextStatus: string, confirmed: boolean | undefined) {
  if (currentStatus === "published" && nextStatus !== "published" && confirmed !== true) {
    throw new ApiError(422, UNPUBLISH_MESSAGE, [{ field: "status", message: UNPUBLISH_DETAIL }]);
  }
}

/** Bulk unpublish and archive remove published items from the site, so they need the same confirmation. */
export function requireBulkRemovalConfirmation(action: string, confirmed: boolean | undefined) {
  if ((REMOVING_BULK_ACTIONS as readonly string[]).includes(action) && confirmed !== true) {
    throw new ApiError(422, UNPUBLISH_MESSAGE, [{ field: "confirmUnpublish", message: UNPUBLISH_DETAIL }]);
  }
}
