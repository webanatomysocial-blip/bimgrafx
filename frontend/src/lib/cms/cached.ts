import { cacheLife, cacheTag } from "next/cache";
import type { BlogDetail, BlogSummary, ProjectDetail, ProjectFilters, ProjectSummary, SeoPublicListItem, SeoPublicPage, SettingsValues, TaxonomyItem } from "@/lib/api/types";
import { fetchPublic, toQuery, type PublicEnvelope } from "./public-api";
import { blogTag, projectTag, seoTag } from "./tags";

// Public reads. Each function sets its own cacheLife and cacheTag (Next requires them in the cached function).
// Windows: blogs and projects 60 seconds, categories, services and settings 300 seconds. Tags let a CMS write
// refresh only what it changed (see /cms-revalidate); the time window is the fallback if that call fails.
// 404 results are cached as null under the same tags, so a publish or unpublish refreshes them right away.

type ListQuery = Record<string, string | number | boolean | undefined>;

export async function getBlogs(query: ListQuery): Promise<PublicEnvelope<BlogSummary[]> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("blogs");
  return fetchPublic<BlogSummary[]>(`/blogs${toQuery(query)}`);
}

export async function getBlog(slug: string): Promise<PublicEnvelope<BlogDetail> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("blogs", blogTag(slug));
  return fetchPublic<BlogDetail>(`/blogs/${encodeURIComponent(slug)}`);
}

export async function getRelatedBlogs(slug: string, limit = 3): Promise<PublicEnvelope<BlogSummary[]> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("blogs", blogTag(slug));
  return fetchPublic<BlogSummary[]>(`/blogs/${encodeURIComponent(slug)}/related${toQuery({ limit })}`);
}

export async function getBlogCategories(): Promise<PublicEnvelope<TaxonomyItem[]> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("blogs");
  return fetchPublic<TaxonomyItem[]>("/blogs/categories");
}

export async function getProjects(query: ListQuery): Promise<PublicEnvelope<ProjectSummary[]> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("projects");
  return fetchPublic<ProjectSummary[]>(`/projects${toQuery(query)}`);
}

export async function getProject(slug: string): Promise<PublicEnvelope<ProjectDetail> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("projects", projectTag(slug));
  return fetchPublic<ProjectDetail>(`/projects/${encodeURIComponent(slug)}`);
}

export async function getRelatedProjects(slug: string): Promise<PublicEnvelope<ProjectSummary[]> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("projects", projectTag(slug));
  return fetchPublic<ProjectSummary[]>(`/projects/${encodeURIComponent(slug)}/related`);
}

export async function getProjectCategories(): Promise<PublicEnvelope<TaxonomyItem[]> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("projects");
  return fetchPublic<TaxonomyItem[]>("/projects/categories");
}

export async function getProjectFilters(): Promise<PublicEnvelope<ProjectFilters> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("projects");
  return fetchPublic<ProjectFilters>("/projects/filters");
}

export async function getServices(): Promise<PublicEnvelope<TaxonomyItem[]> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("services");
  return fetchPublic<TaxonomyItem[]>("/services");
}

export async function getSettings(): Promise<PublicEnvelope<SettingsValues> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("settings");
  return fetchPublic<SettingsValues>("/settings");
}

// Static page SEO. Every save or reset sends the "seo" tag (and "seo:<key>"), so these refresh at once.
// The sitemap reads getSeoPages, so it refreshes with the same tag.
export async function getSeoPage(pageKey: string): Promise<PublicEnvelope<SeoPublicPage> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("seo", seoTag(pageKey));
  return fetchPublic<SeoPublicPage>(`/seo/pages/${encodeURIComponent(pageKey)}`);
}

export async function getSeoPages(): Promise<PublicEnvelope<SeoPublicListItem[]> | null> {
  "use cache";
  cacheLife({ revalidate: 300, expire: 3600 });
  cacheTag("seo");
  return fetchPublic<SeoPublicListItem[]>("/seo/pages");
}
