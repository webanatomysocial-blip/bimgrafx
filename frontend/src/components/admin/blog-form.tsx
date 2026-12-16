"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuthors, usePermissions, useSaveBlog, useSession, useTaxonomyOptions } from "@/lib/api/hooks";
import type { BlogDetail, ContentStatus, ImageRef, MediaItem } from "@/lib/api/types";
import { fromDateTimeLocal, toDateTimeLocal } from "@/lib/format";
import { ConfirmAction, Field, applyServerErrors } from "./common";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";
import { ImageSlot } from "./image-slot";
import { MediaPickerDialog } from "./media-picker";
import { RichTextEditor } from "./rich-text-editor";
import { SeoFields } from "./seo-fields";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUS_LABELS: Record<ContentStatus, string> = { draft: "Draft", published: "Published", archived: "Archived" };

const schema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(255, "Title must be 255 characters or fewer"),
  slug: z.string().trim().max(191).refine((v) => v === "" || SLUG_PATTERN.test(v), "Use lowercase letters, numbers and single hyphens"),
  excerpt: z.string().max(1000, "Excerpt must be 1000 characters or fewer"),
  content: z.string(),
  status: z.enum(["draft", "published", "archived"]),
  authorId: z.number().nullable(),
  categoryId: z.string(),
  tagIds: z.array(z.number()),
  featuredImageId: z.number().nullable(),
  socialImageId: z.number().nullable(),
  isFeatured: z.boolean(),
  publishedAt: z.string(),
  seoTitle: z.string().max(255, "SEO title must be 255 characters or fewer"),
  seoDescription: z.string().max(320, "Meta description must be 320 characters or fewer"),
  canonicalUrl: z.string().max(500).refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with https:// or http://"),
  ogTitle: z.string().max(255),
  ogDescription: z.string().max(320),
});

type FormValues = z.infer<typeof schema>;

function defaultsFrom(blog?: BlogDetail): FormValues {
  return {
    title: blog?.title ?? "",
    slug: blog?.slug ?? "",
    excerpt: blog?.excerpt ?? "",
    content: blog?.content ?? "",
    status: blog?.status ?? "draft",
    authorId: blog?.authorId ?? null,
    categoryId: blog?.categoryId ? String(blog.categoryId) : "",
    tagIds: blog?.tagIds ?? [],
    featuredImageId: blog?.featuredImageId ?? null,
    socialImageId: blog?.socialImageId ?? null,
    isFeatured: blog?.isFeatured ?? false,
    publishedAt: toDateTimeLocal(blog?.publishedAt),
    seoTitle: blog?.seoTitle ?? "",
    seoDescription: blog?.seoDescription ?? "",
    canonicalUrl: blog?.canonicalUrl ?? "",
    ogTitle: blog?.ogTitle ?? "",
    ogDescription: blog?.ogDescription ?? "",
  };
}

/** Sends only what the user can change. Omitted fields keep their stored value on PATCH. */
function buildPayload(values: FormValues, dirty: Partial<Record<keyof FormValues, unknown>>, isNew: boolean, status: ContentStatus) {
  const text = (s: string) => (s.trim() === "" ? null : s.trim());
  return {
    title: values.title,
    slug: values.slug && (isNew || dirty.slug) ? values.slug : undefined,
    excerpt: text(values.excerpt),
    content: values.content,
    status,
    // New posts default to the signed-in user on the server, so null is sent until the user picks someone.
    authorId: isNew || dirty.authorId ? values.authorId : undefined,
    categoryId: values.categoryId ? Number(values.categoryId) : null,
    tagIds: values.tagIds,
    featuredImageId: values.featuredImageId,
    socialImageId: values.socialImageId,
    isFeatured: values.isFeatured,
    publishedAt: isNew || dirty.publishedAt ? fromDateTimeLocal(values.publishedAt) : undefined,
    seoTitle: text(values.seoTitle),
    seoDescription: text(values.seoDescription),
    canonicalUrl: text(values.canonicalUrl),
    ogTitle: text(values.ogTitle),
    ogDescription: text(values.ogDescription),
  };
}

export function BlogForm({ blog }: { blog?: BlogDetail }) {
  const router = useRouter();
  const save = useSaveBlog(blog?.id);
  const categories = useTaxonomyOptions("blog-category");
  const tags = useTaxonomyOptions("tag");
  const isNew = !blog;

  const [version, setVersion] = useState<number | null>(blog?.version ?? null);
  const { can } = usePermissions();
  const canPublish = can("content:publish");
  const authors = useAuthors();
  const session = useSession();
  const [featured, setFeatured] = useState<ImageRef | null>(blog?.featuredImage ?? null);
  const [social, setSocial] = useState<ImageRef | null>(blog?.socialImage ?? null);
  const [picker, setPicker] = useState<"featured" | "social" | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  // Status comes from the server after each save, so the header actions always match what is live.
  const [savedStatus, setSavedStatus] = useState<ContentStatus>(blog?.status ?? "draft");
  const isPublished = savedStatus === "published";

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaultsFrom(blog) });
  const { isDirty, dirtyFields, isSubmitting } = form.formState;
  const title = useWatch({ control: form.control, name: "title" });
  const slug = useWatch({ control: form.control, name: "slug" });
  const excerpt = useWatch({ control: form.control, name: "excerpt" });
  const tagIds = useWatch({ control: form.control, name: "tagIds" });

  // Warn before the tab closes or reloads with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  // Taking published content off the site needs an explicit confirmation, so no normal save can do it.
  const submit = (status: ContentStatus, confirmUnpublish = false) =>
    form.handleSubmit(async (values) => {
      setFormError(null);
      try {
        const saved = await save.mutateAsync({
          ...buildPayload(values, dirtyFields, isNew, status),
          ...(confirmUnpublish ? { confirmUnpublish: true } : {}),
          // Lets the server reject the save if another session changed the post since it was loaded.
          expectedVersion: isNew ? undefined : version ?? undefined,
        });
        toast.success(confirmUnpublish ? "Moved to draft" : status === "published" ? (isPublished ? "Changes saved" : "Published") : "Draft saved");
        if (isNew) {
          router.replace(`/admin/blogs/${saved.id}/edit`);
          return;
        }
        setVersion(saved.version);
        setSavedStatus(saved.status);
        setFeatured(saved.featuredImage);
        setSocial(saved.socialImage);
        form.reset(defaultsFrom(saved));
      } catch (error) {
        setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof FormValues, e)) ?? "Could not save. Please try again.");
      }
    })();

  const onPicked = (item: MediaItem) => {
    if (picker === "featured") {
      form.setValue("featuredImageId", item.id, { shouldDirty: true });
      setFeatured({ id: item.id, url: item.url, thumbnailUrl: item.thumbnailUrl, altText: item.altText, width: item.width, height: item.height });
    } else if (picker === "social") {
      form.setValue("socialImageId", item.id, { shouldDirty: true });
      setSocial({ id: item.id, url: item.url, thumbnailUrl: item.thumbnailUrl, altText: item.altText, width: item.width, height: item.height });
    }
  };

  const toggleTag = (id: number) => {
    const current = form.getValues("tagIds");
    form.setValue("tagIds", current.includes(id) ? current.filter((t) => t !== id) : [...current, id], { shouldDirty: true });
  };

  const categoryItems: Record<string, string> = { none: "No category" };
  for (const c of categories.data ?? []) categoryItems[String(c.id)] = c.name;
  const busy = isSubmitting || save.isPending;

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6">
      <UnsavedChangesGuard dirty={isDirty} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" size="sm" render={<Link href="/admin/blogs" />} className="w-fit">
          <ArrowLeft /> All blogs
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          {blog ? (
            <Button variant="outline" size="sm" render={<Link href={`/admin/blogs/${blog.id}/preview`} />}>
              <Eye /> Preview
            </Button>
          ) : null}
          {isPublished ? null : (
            <Button type="button" variant="outline" disabled={busy} onClick={() => submit("draft")}>
              Save draft
            </Button>
          )}
          {canPublish ? (
            <Button type="button" disabled={busy} onClick={() => submit("published")}>
              {isPublished ? "Update" : "Publish"}
            </Button>
          ) : null}
          {isPublished && canPublish ? (
            <ConfirmAction
              trigger={<Button type="button" variant="outline" disabled={busy}>Move to draft</Button>}
              title="Move this post to draft?"
              description="It will be removed from the public website. It disappears from listings and its public page stops working until you publish it again. Unsaved edits on this page are saved with this change."
              confirmLabel="Move to draft"
              destructive
              onConfirm={() => submit("draft", true)}
            />
          ) : null}
        </div>
      </div>

      <h1 className="text-xl font-semibold tracking-tight text-foreground">{isNew ? "New blog" : "Edit blog"}</h1>

      {formError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-5">
              <Field label="Title" htmlFor="blog-title" error={form.formState.errors.title?.message}>
                <Input id="blog-title" {...form.register("title")} aria-invalid={!!form.formState.errors.title} />
              </Field>
              <Field
                label="Slug"
                htmlFor="blog-slug"
                error={form.formState.errors.slug?.message}
                hint={isNew ? "Generated from the title if left empty." : "Changing the slug changes the public URL."}
              >
                <Input id="blog-slug" {...form.register("slug")} aria-invalid={!!form.formState.errors.slug} />
              </Field>
              <Field label="Excerpt" htmlFor="blog-excerpt" error={form.formState.errors.excerpt?.message} hint={`${excerpt.length}/1000`}>
                <Textarea id="blog-excerpt" rows={3} {...form.register("excerpt")} />
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Content</span>
                <Controller
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <RichTextEditor value={field.value} onChange={(html) => field.onChange(html)} purpose="blog" placeholder="Write the article…" />
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Search & social</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <SeoFields
                form={form}
                slug={slug}
                urlPrefix="/insights/"
                fallbackTitle={title}
                fallbackDescription={excerpt}
              />
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Social share image</span>
                <ImageSlot image={social} onChoose={() => setPicker("social")} onRemove={() => { form.setValue("socialImageId", null, { shouldDirty: true }); setSocial(null); }} />
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Author</CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                // Editors may only attribute posts to themselves; the API enforces this too.
                const isAdmin = session.data?.user.role === "admin";
                const options = (authors.data ?? []).filter((a) => isAdmin || a.id === session.data?.user.id);
                const authorItems: Record<string, string> = {};
                for (const a of options) authorItems[String(a.id)] = a.name;
                return (
                  <Controller
                    control={form.control}
                    name="authorId"
                    render={({ field }) => (
                      <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(v ? Number(v) : null)} items={authorItems}>
                        <SelectTrigger aria-label="Author" className="w-full">
                          <SelectValue placeholder="You (default)" />
                        </SelectTrigger>
                        <SelectContent>
                          {options.map((a) => (
                            <SelectItem key={a.id} value={String(a.id)}>
                              {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                );
              })()}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Publishing</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <Field label="Status" hint={isPublished ? "Live on the public website. Use Move to draft to take it down." : "Use Save draft to keep it private, or Publish to make it public."}>
                <p className="text-sm text-foreground">{STATUS_LABELS[savedStatus]}</p>
              </Field>
              <Field label="Publish date" htmlFor="blog-published-at" error={form.formState.errors.publishedAt?.message} hint="Leave empty to publish immediately. A future date schedules the post.">
                <Input id="blog-published-at" type="datetime-local" {...form.register("publishedAt")} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" {...form.register("isFeatured")} />
                Feature this post
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Featured image</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageSlot
                image={featured}
                onChoose={() => setPicker("featured")}
                onRemove={() => {
                  form.setValue("featuredImageId", null, { shouldDirty: true });
                  setFeatured(null);
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Category</CardTitle>
            </CardHeader>
            <CardContent>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" || !v ? "" : v)} items={categoryItems}>
                    <SelectTrigger aria-label="Category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No category</SelectItem>
                      {(categories.data ?? []).map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tags</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {(tags.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No tags yet. Create them on the Tags page.</p>
              ) : (
                (tags.data ?? []).map((tag) => (
                  <label key={tag.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-primary" checked={tagIds.includes(tag.id)} onChange={() => toggleTag(tag.id)} />
                    {tag.name}
                  </label>
                ))
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <MediaPickerDialog
        open={picker !== null}
        onOpenChange={(open) => !open && setPicker(null)}
        onSelect={onPicked}
        purpose="blog"
        title={picker === "social" ? "Choose a social share image" : "Choose a featured image"}
      />
    </form>
  );
}
