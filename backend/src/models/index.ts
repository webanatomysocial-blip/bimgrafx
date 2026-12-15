import type { Permission, Role } from "../config/permissions";

export type { Role };

export type ContentStatus = "draft" | "published" | "archived";
export type MediaType = "image" | "document" | "video";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthContext {
  sessionId: string;
  csrfToken: string;
  user: AuthUser;
  permissions: Permission[];
}

export interface MediaDto {
  id: number;
  originalName: string;
  mediaType: MediaType;
  mimeType: string;
  /** Public URL for images. Documents and videos are private and have url = null. */
  url: string | null;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
  fileSize: number;
  createdAt: string;
}

export interface TaxonomyRef {
  id: number;
  name: string;
  slug: string;
}
