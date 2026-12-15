"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, setCsrfToken, uploadWithProgress, type QueryParams } from "./client";
import type {
  ActivityItem,
  Author,
  BlogDetail,
  BlogSummary,
  CurrentUser,
  DashboardStats,
  MediaDetail,
  MediaItem,
  ProjectDetail,
  ProjectSummary,
  SessionInfo,
  SeoPageDetail,
  SeoPageListItem,
  SeoPagesSyncResult,
  SettingsValues,
  TaxonomyItem,
  TaxonomyKind,
  UploadPurpose,
  UserRow,
} from "./types";

/** Lists keep the previous page visible while the next one loads. */
function listOptions() {
  return { placeholderData: keepPreviousData };
}

// ---------- Session ----------

/** Permission checks for showing controls. The server still enforces every permission on each request. */
export function usePermissions() {
  const session = useSession();
  const granted = new Set(session.data?.permissions ?? []);
  return { ready: session.isSuccess, can: (permission: string) => granted.has(permission) };
}

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const session = (await apiRequest<SessionInfo>("/auth/me")).data;
      setCsrfToken(session.csrfToken);
      return session;
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { email: string; password: string }) =>
      (await apiRequest<SessionInfo & { expiresAt: string }>("/auth/login", { method: "POST", body: input })).data,
    onSuccess: (session) => {
      setCsrfToken(session.csrfToken);
      qc.setQueryData(["session"], session);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => apiRequest<null>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      setCsrfToken(null);
      qc.clear();
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name?: string; email?: string }) =>
      (await apiRequest<CurrentUser>("/auth/profile", { method: "PATCH", body: input })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["session"] }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (input: { currentPassword: string; newPassword: string }) =>
      apiRequest<null>("/auth/password", { method: "PATCH", body: input }),
  });
}

// ---------- Authors ----------

/** Active users who can be chosen as a post author (id and name only). */
export function useAuthors() {
  return useQuery({
    queryKey: ["authors"],
    queryFn: async () => (await apiRequest<Author[]>("/admin/authors")).data,
    staleTime: 60_000,
  });
}

// ---------- Dashboard ----------

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await apiRequest<DashboardStats>("/admin/dashboard/stats")).data,
  });
}

// ---------- Blogs ----------

export interface BlogListParams extends QueryParams {
  page: number;
  limit: number;
  q?: string;
  status?: string;
  categoryId?: number;
  sort?: string;
  order?: string;
}

export function useAdminBlogs(params: BlogListParams) {
  return useQuery({
    queryKey: ["blogs", params],
    queryFn: async () => apiRequest<BlogSummary[]>("/admin/blogs", { query: params }),
    ...listOptions(),
  });
}

export function useAdminBlog(id: number | null) {
  return useQuery({
    queryKey: ["blog", id],
    queryFn: async () => (await apiRequest<BlogDetail>(`/admin/blogs/${id}`)).data,
    enabled: id !== null && Number.isFinite(id),
  });
}

function invalidateBlogs(qc: ReturnType<typeof useQueryClient>, id?: number) {
  qc.invalidateQueries({ queryKey: ["blogs"] });
  qc.invalidateQueries({ queryKey: ["dashboard"] });
  if (id !== undefined) qc.invalidateQueries({ queryKey: ["blog", id] });
}

export function useSaveBlog(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Record<string, unknown>) => {
      const result = id
        ? await apiRequest<BlogDetail>(`/admin/blogs/${id}`, { method: "PATCH", body: input })
        : await apiRequest<BlogDetail>("/admin/blogs", { method: "POST", body: input });
      return result.data;
    },
    onSuccess: (blog) => {
      invalidateBlogs(qc, blog.id);
      qc.setQueryData(["blog", blog.id], blog);
    },
  });
}

export function useBlogAction() {
  const qc = useQueryClient();
  return {
    remove: useMutation({
      mutationFn: async (id: number) => apiRequest<null>(`/admin/blogs/${id}`, { method: "DELETE" }),
      onSuccess: () => invalidateBlogs(qc),
    }),
    duplicate: useMutation({
      mutationFn: async (id: number) => (await apiRequest<BlogDetail>(`/admin/blogs/${id}/duplicate`, { method: "POST" })).data,
      onSuccess: () => invalidateBlogs(qc),
    }),
    bulk: useMutation({
      mutationFn: async (input: { ids: number[]; action: string; confirmUnpublish?: boolean }) =>
        (await apiRequest<{ affected: number }>("/admin/blogs/bulk", { method: "POST", body: input })).data,
      onSuccess: () => invalidateBlogs(qc),
    }),
  };
}

// ---------- Projects ----------

export interface ProjectListParams extends QueryParams {
  page: number;
  limit: number;
  q?: string;
  status?: string;
  categoryId?: number;
  country?: string;
  year?: number;
  serviceId?: number;
  featured?: boolean;
  sort?: string;
  order?: string;
}

export function useAdminProjects(params: ProjectListParams) {
  return useQuery({
    queryKey: ["projects", params],
    queryFn: async () => apiRequest<ProjectSummary[]>("/admin/projects", { query: params }),
    ...listOptions(),
  });
}

export function useAdminProject(id: number | null) {
  return useQuery({
    queryKey: ["project", id],
    queryFn: async () => (await apiRequest<ProjectDetail>(`/admin/projects/${id}`)).data,
    enabled: id !== null && Number.isFinite(id),
  });
}

function invalidateProjects(qc: ReturnType<typeof useQueryClient>, id?: number) {
  qc.invalidateQueries({ queryKey: ["projects"] });
  qc.invalidateQueries({ queryKey: ["dashboard"] });
  if (id !== undefined) qc.invalidateQueries({ queryKey: ["project", id] });
}

export function useSaveProject(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Record<string, unknown>) => {
      const result = id
        ? await apiRequest<ProjectDetail>(`/admin/projects/${id}`, { method: "PATCH", body: input })
        : await apiRequest<ProjectDetail>("/admin/projects", { method: "POST", body: input });
      return result.data;
    },
    onSuccess: (project) => {
      invalidateProjects(qc, project.id);
      qc.setQueryData(["project", project.id], project);
    },
  });
}

/** Saves the display order of the given projects (in the order listed). */
export function useReorderProjects() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: number[]) => (await apiRequest<{ affected: number }>("/admin/projects/order", { method: "PATCH", body: { ids } })).data,
    onSuccess: () => invalidateProjects(qc),
  });
}

export function useProjectAction() {
  const qc = useQueryClient();
  return {
    remove: useMutation({
      mutationFn: async (id: number) => apiRequest<null>(`/admin/projects/${id}`, { method: "DELETE" }),
      onSuccess: () => invalidateProjects(qc),
    }),
    duplicate: useMutation({
      mutationFn: async (id: number) => (await apiRequest<ProjectDetail>(`/admin/projects/${id}/duplicate`, { method: "POST" })).data,
      onSuccess: () => invalidateProjects(qc),
    }),
    bulk: useMutation({
      mutationFn: async (input: { ids: number[]; action: string; confirmUnpublish?: boolean }) =>
        (await apiRequest<{ affected: number }>("/admin/projects/bulk", { method: "POST", body: input })).data,
      onSuccess: () => invalidateProjects(qc),
    }),
  };
}

// ---------- Media ----------

export interface MediaListParams extends QueryParams {
  page: number;
  limit: number;
  q?: string;
  type?: string;
  sort?: string;
  order?: string;
}

export function useMediaList(params: MediaListParams) {
  return useQuery({
    queryKey: ["media", params],
    queryFn: async () => apiRequest<(MediaItem & { usageCount: number })[]>("/admin/media", { query: params }),
    ...listOptions(),
  });
}

export function useMediaDetail(id: number | null) {
  return useQuery({
    queryKey: ["media-detail", id],
    queryFn: async () => (await apiRequest<MediaDetail>(`/admin/media/${id}`)).data,
    enabled: id !== null,
  });
}

function invalidateMedia(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ["media"] });
  qc.invalidateQueries({ queryKey: ["media-detail"] });
  qc.invalidateQueries({ queryKey: ["dashboard"] });
}

export function useMediaActions() {
  const qc = useQueryClient();
  return {
    upload: (files: File[], purpose: UploadPurpose, onProgress: (percent: number) => void) => {
      const form = new FormData();
      for (const file of files) form.append("files", file);
      return uploadWithProgress<MediaItem[]>(`/admin/media/upload?purpose=${purpose}`, form, onProgress).then((result) => {
        invalidateMedia(qc);
        return result.data;
      });
    },
    update: useMutation({
      mutationFn: async (input: { id: number; altText?: string; originalName?: string }) => {
        const { id, ...body } = input;
        return (await apiRequest<MediaDetail>(`/admin/media/${id}`, { method: "PATCH", body })).data;
      },
      onSuccess: () => invalidateMedia(qc),
    }),
    remove: useMutation({
      mutationFn: async (id: number) => apiRequest<null>(`/admin/media/${id}`, { method: "DELETE" }),
      onSuccess: () => invalidateMedia(qc),
    }),
  };
}

// ---------- Taxonomy (categories, tags, services) ----------

export const TAXONOMY_PATHS: Record<TaxonomyKind, string> = {
  "blog-category": "/admin/blog-categories",
  "project-category": "/admin/project-categories",
  tag: "/admin/tags",
  service: "/admin/services",
};

export function useTaxonomy(kind: TaxonomyKind, params: { page: number; limit: number; q?: string }) {
  return useQuery({
    queryKey: ["taxonomy", kind, params],
    queryFn: async () => apiRequest<TaxonomyItem[]>(TAXONOMY_PATHS[kind], { query: params }),
    ...listOptions(),
  });
}

/** Full list for select controls (up to 100 items). */
export function useTaxonomyOptions(kind: TaxonomyKind) {
  return useQuery({
    queryKey: ["taxonomy-options", kind],
    queryFn: async () => (await apiRequest<TaxonomyItem[]>(TAXONOMY_PATHS[kind], { query: { limit: 100 } })).data,
    staleTime: 30_000,
  });
}

export function useTaxonomyActions(kind: TaxonomyKind) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["taxonomy", kind] });
    qc.invalidateQueries({ queryKey: ["taxonomy-options", kind] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["blogs"] });
    qc.invalidateQueries({ queryKey: ["projects"] });
  };
  return {
    create: useMutation({
      mutationFn: async (input: { name: string; slug?: string | null; displayOrder?: number }) =>
        (await apiRequest<TaxonomyItem>(TAXONOMY_PATHS[kind], { method: "POST", body: input })).data,
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: async (input: { id: number; name?: string; slug?: string | null; displayOrder?: number }) => {
        const { id, ...body } = input;
        return (await apiRequest<TaxonomyItem>(`${TAXONOMY_PATHS[kind]}/${id}`, { method: "PATCH", body })).data;
      },
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: async (input: { id: number; reassignTo?: number }) =>
        apiRequest<null>(`${TAXONOMY_PATHS[kind]}/${input.id}`, {
          method: "DELETE",
          query: { reassignTo: input.reassignTo },
        }),
      onSuccess: invalidate,
    }),
  };
}

// ---------- Users ----------

export function useUsers(params: { page: number; limit: number; q?: string; role?: string }) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: async () => apiRequest<UserRow[]>("/admin/users", { query: params }),
    ...listOptions(),
  });
}

export function useUserActions() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["users"] });
  return {
    create: useMutation({
      mutationFn: async (input: { name: string; email: string; role: string; password: string }) =>
        (await apiRequest<UserRow>("/admin/users", { method: "POST", body: input })).data,
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: async (input: { id: number; name?: string; email?: string; role?: string; isActive?: boolean; password?: string }) => {
        const { id, ...body } = input;
        return (await apiRequest<UserRow>(`/admin/users/${id}`, { method: "PATCH", body })).data;
      },
      onSuccess: invalidate,
    }),
  };
}

// ---------- Settings ----------

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await apiRequest<SettingsValues>("/admin/settings")).data,
  });
}

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<SettingsValues>) =>
      (await apiRequest<SettingsValues>("/admin/settings", { method: "PATCH", body: input })).data,
    onSuccess: (settings) => qc.setQueryData(["settings"], settings),
  });
}

// ---------- Static page SEO ----------

export function useSeoPages() {
  return useQuery({
    queryKey: ["seo-pages"],
    queryFn: async () => (await apiRequest<SeoPageListItem[]>("/admin/seo/pages")).data,
  });
}

/** Re-reads the static page manifest on the server. Saved SEO settings are kept. */
export function useSyncSeoPages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => (await apiRequest<SeoPagesSyncResult>("/admin/seo/pages/sync", { method: "POST" })).data,
    onSuccess: (result) => {
      qc.setQueryData(["seo-pages"], result.pages);
      qc.invalidateQueries({ queryKey: ["seo-pages"] });
    },
  });
}

export function useSeoPage(pageKey: string) {
  return useQuery({
    queryKey: ["seo-page", pageKey],
    queryFn: async () => (await apiRequest<SeoPageDetail>(`/admin/seo/pages/${encodeURIComponent(pageKey)}`)).data,
  });
}

export type SeoPageInput = {
  expectedVersion: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsIndex?: boolean | null;
  robotsFollow?: boolean | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageId?: number | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImageId?: number | null;
  twitterCardType?: "summary" | "summary_large_image" | null;
};

export function useSaveSeoPage(pageKey: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: SeoPageInput) =>
      (await apiRequest<SeoPageDetail>(`/admin/seo/pages/${encodeURIComponent(pageKey)}`, { method: "PATCH", body: input })).data,
    onSuccess: (page) => {
      qc.setQueryData(["seo-page", pageKey], page);
      qc.invalidateQueries({ queryKey: ["seo-pages"] });
    },
  });
}

export function useResetSeoPage(pageKey: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (expectedVersion: number) =>
      (
        await apiRequest<SeoPageDetail>(`/admin/seo/pages/${encodeURIComponent(pageKey)}`, {
          method: "DELETE",
          query: { expectedVersion },
        })
      ).data,
    onSuccess: (page) => {
      qc.setQueryData(["seo-page", pageKey], page);
      qc.invalidateQueries({ queryKey: ["seo-pages"] });
    },
  });
}

// ---------- Activity ----------

export function useActivity(params: { page: number; limit: number; action?: string; entityType?: string }) {
  return useQuery({
    queryKey: ["activity", params],
    queryFn: async () => apiRequest<ActivityItem[]>("/admin/activity", { query: params }),
    ...listOptions(),
  });
}

