// Mirrors the backend response shapes (backend/src/services/*). Keep in sync when the API changes.

export type Role = "admin" | "editor";
export type ContentStatus = "draft" | "published" | "archived";
export type MediaType = "image" | "document" | "video";
export type UploadPurpose = "blog" | "portfolio" | "document" | "video";
export type TaxonomyKind = "blog-category" | "project-category" | "tag" | "service";

export interface FieldError {
  field: string;
  message: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface SessionInfo {
  user: CurrentUser;
  permissions: string[];
  csrfToken: string;
}

export interface MediaItem {
  id: number;
  originalName: string;
  mediaType: MediaType;
  mimeType: string;
  url: string | null;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
  fileSize: number;
  createdAt: string;
  usageCount?: number;
}

export interface MediaDetail extends MediaItem {
  originalSize: number | null;
  references: { blogs: number; projects: number; galleries: number; settings: number; pageSeo: number };
}

export interface ImageRef {
  id: number;
  url: string | null;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface TaxonomyRef {
  id: number;
  name: string;
  slug: string;
}

export interface Author {
  id: number;
  name: string;
}

export interface BlogSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: ContentStatus;
  isFeatured: boolean;
  readingTimeMinutes: number | null;
  publishedAt: string | null;
  updatedAt: string;
  /** Increments on every save; sent back as expectedVersion to block stale overwrites. */
  version: number;
  createdAt: string;
  category: TaxonomyRef | null;
  author: { id: number; name: string } | null;
  featuredImage: ImageRef | null;
  tags: TaxonomyRef[];
}

export interface BlogDetail extends BlogSummary {
  content: string;
  authorId: number | null;
  categoryId: number | null;
  featuredImageId: number | null;
  socialImageId: number | null;
  socialImage: ImageRef | null;
  tagIds: number[];
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
}

export interface GalleryItem extends ImageRef {
  caption: string | null;
  order: number;
}

export interface ProjectSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: ContentStatus;
  isFeatured: boolean;
  displayOrder: number;
  clientName: string | null;
  location: string | null;
  country: string | null;
  projectYear: number | null;
  projectArea: string | null;
  publishedAt: string | null;
  updatedAt: string;
  version: number;
  createdAt: string;
  category: TaxonomyRef | null;
  coverImage: ImageRef | null;
  services: TaxonomyRef[];
}

export interface ProjectDetail extends ProjectSummary {
  description: string;
  categoryId: number | null;
  coverImageId: number | null;
  socialImageId: number | null;
  socialImage: ImageRef | null;
  serviceIds: number[];
  gallery: GalleryItem[];
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
}

/** Distinct countries and years of published projects, for the Projects filters. */
export interface ProjectFilters {
  countries: string[];
  years: number[];
}

export interface TaxonomyItem {
  id: number;
  name: string;
  slug: string;
  displayOrder?: number;
  usageCount: number;
}

export interface UserRow {
  id: number;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SettingsValues {
  siteName: string;
  siteDescription: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  officeAddress: string | null;
  socialLinks: SocialLink[];
  defaultSeoTitle: string | null;
  defaultSeoDescription: string | null;
  defaultSocialImageId: number | null;
  defaultLogoId: number | null;
  googleSiteVerification: string | null;
  bingSiteVerification: string | null;
  blogPageSize: number;
  portfolioPageSize: number;
}

// ---------- Static page SEO ----------

export type SeoPageStatus = "active" | "planned" | "retired";
export type TwitterCardType = "summary" | "summary_large_image";

/** Resolved values after the fallback order: override, then code default, then global setting. */
export interface SeoResolved {
  title: string;
  description: string | null;
  canonicalUrl: string | null;
  robots: { index: boolean; follow: boolean };
  openGraph: { title: string; description: string | null; image: ImageRef | null };
  twitter: { title: string; description: string | null; image: ImageRef | null; cardType: TwitterCardType };
}

/** Editor overrides. null means "use the default". */
export interface SeoOverrides {
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  robotsIndex: boolean | null;
  robotsFollow: boolean | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: ImageRef | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage: ImageRef | null;
  twitterCardType: TwitterCardType | null;
}

export interface SeoPageListItem {
  pageKey: string;
  name: string;
  path: string;
  status: SeoPageStatus;
  /** The page calls the shared metadata helper. False means its SEO settings are saved but not yet used by the page. */
  seoIntegrated: boolean;
  title: string;
  robotsIndex: boolean;
  hasOverrides: boolean;
  version: number;
  updatedAt: string | null;
}

export interface SeoPagesSyncResult {
  summary: { total: number; active: number; planned: number; retired: number; added: string[]; removed: string[] };
  pages: SeoPageListItem[];
}

export interface SeoPageDetail {
  pageKey: string;
  name: string;
  path: string;
  status: SeoPageStatus;
  version: number;
  updatedAt: string | null;
  hasOverrides: boolean;
  defaults: { title: string; description: string | null; indexable: boolean; follow: boolean };
  globals: {
    siteName: string;
    defaultSeoTitle: string | null;
    defaultSeoDescription: string | null;
    defaultSocialImage: ImageRef | null;
  };
  overrides: SeoOverrides;
  effective: SeoResolved;
}

/** Public metadata for one static page: the values the public site may expose. */
export interface SeoPublicPage {
  pageKey: string;
  path: string;
  title: string;
  description: string | null;
  canonicalUrl: string | null;
  robots: { index: boolean; follow: boolean };
  openGraph: { title: string; description: string | null; image: ImageRef | null };
  twitter: { title: string; description: string | null; image: ImageRef | null; cardType: TwitterCardType };
  updatedAt: string | null;
}

export interface SeoPublicListItem {
  pageKey: string;
  path: string;
  sitemapEligible: boolean;
  updatedAt: string | null;
}

export interface ActivityItem {
  id: number;
  action: string;
  entityType: string | null;
  entityId: string | null;
  summary: string | null;
  userName: string | null;
  createdAt: string;
}

export interface DashboardStats {
  totals: {
    blogs: number;
    publishedBlogs: number;
    draftBlogs: number;
    projects: number;
    publishedProjects: number;
    draftProjects: number;
    featuredProjects: number;
    mediaFiles: number;
    storageBytes: number;
    diskBytes: number;
    diskFiles: number;
  };
  recentContent: { type: "blog" | "project"; id: number; title: string; status: ContentStatus; updatedAt: string }[];
  recentlyUpdatedProjects: { id: number; title: string; slug: string; status: ContentStatus; isFeatured: boolean; updatedAt: string }[];
  recentActivity: ActivityItem[];
}
