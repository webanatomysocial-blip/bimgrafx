/**
 * Single source of truth for what each role may do.
 * Enforced on the backend by requirePermission(); the frontend only hides UI.
 */
export const PERMISSIONS = [
  "content:read",
  "content:write",
  "content:publish",
  "content:delete",
  "media:upload",
  "media:delete",
  "taxonomy:write",
  "taxonomy:delete",
  "services:manage",
  "users:manage",
  "settings:manage",
  "seo:manage",
  "activity:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];
export type Role = "admin" | "editor";

const EDITOR_PERMISSIONS: Permission[] = [
  "content:read",
  "content:write",
  "content:publish",
  "media:upload",
  "taxonomy:write",
];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: PERMISSIONS,
  editor: EDITOR_PERMISSIONS,
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
