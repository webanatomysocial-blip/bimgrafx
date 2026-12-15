"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type DragEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowLeft, ArrowUp, Eye, GripVertical, ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePermissions, useSaveProject, useTaxonomyOptions } from "@/lib/api/hooks";
import type { ContentStatus, ImageRef, MediaItem, ProjectDetail } from "@/lib/api/types";
import { fromDateTimeLocal, toDateTimeLocal } from "@/lib/format";
import { ConfirmAction, Field, applyServerErrors } from "./common";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";
import { ImageSlot } from "./image-slot";
import { MediaPickerDialog } from "./media-picker";
import { RichTextEditor } from "./rich-text-editor";
import { SeoFields } from "./seo-fields";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUS_LABELS: Record<ContentStatus, string> = { draft: "Draft", published: "Published", archived: "Archived" };

const galleryEntry = z.object({
  mediaId: z.number(),
  caption: z.string().max(255),
  thumbnailUrl: z.string().nullable(),
});

const schema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(255, "Title must be 255 characters or fewer"),
  slug: z.string().trim().max(191).refine((v) => v === "" || SLUG_PATTERN.test(v), "Use lowercase letters, numbers and single hyphens"),
  excerpt: z.string().max(1000, "Excerpt must be 1000 characters or fewer"),
  description: z.string(),
  clientName: z.string().max(255),
  location: z.string().max(255),
  country: z.string().max(100),
  projectYear: z.string().refine((v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1900 && Number(v) <= 2100), "Enter a year between 1900 and 2100"),
  projectArea: z.string().max(100),
  categoryId: z.string(),
  serviceIds: z.array(z.number()),
  coverImageId: z.number().nullable(),
  socialImageId: z.number().nullable(),
  gallery: z.array(galleryEntry).max(200, "A project can have at most 200 gallery images"),
  status: z.enum(["draft", "published", "archived"]),
  isFeatured: z.boolean(),
  displayOrder: z.number({ message: "Enter a whole number" }).int("Enter a whole number").min(-100000).max(100000),
  publishedAt: z.string(),
  seoTitle: z.string().max(255, "SEO title must be 255 characters or fewer"),
  seoDescription: z.string().max(320, "Meta description must be 320 characters or fewer"),
  canonicalUrl: z.string().max(500).refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with https:// or http://"),
  ogTitle: z.string().max(255),
  ogDescription: z.string().max(320),
});

type FormValues = z.infer<typeof schema>;

function defaultsFrom(project?: ProjectDetail): FormValues {
  return {
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    excerpt: project?.excerpt ?? "",
    description: project?.description ?? "",
    clientName: project?.clientName ?? "",
    location: project?.location ?? "",
    country: project?.country ?? "",
    projectYear: project?.projectYear ? String(project.projectYear) : "",
    projectArea: project?.projectArea ?? "",
    categoryId: project?.categoryId ? String(project.categoryId) : "",
    serviceIds: project?.serviceIds ?? [],
    coverImageId: project?.coverImageId ?? null,
    socialImageId: project?.socialImageId ?? null,
    gallery: (project?.gallery ?? []).map((g) => ({ mediaId: g.id, caption: g.caption ?? "", thumbnailUrl: g.thumbnailUrl })),
    status: project?.status ?? "draft",
    isFeatured: project?.isFeatured ?? false,
    displayOrder: project?.displayOrder ?? 0,
    publishedAt: toDateTimeLocal(project?.publishedAt),
    seoTitle: project?.seoTitle ?? "",
    seoDescription: project?.seoDescription ?? "",
    canonicalUrl: project?.canonicalUrl ?? "",
    ogTitle: project?.ogTitle ?? "",
    ogDescription: project?.ogDescription ?? "",
  };
}

function buildPayload(values: FormValues, dirty: Partial<Record<keyof FormValues, unknown>>, isNew: boolean, status: ContentStatus) {
  const text = (s: string) => (s.trim() === "" ? null : s.trim());
  return {
    title: values.title,
    slug: values.slug && (isNew || dirty.slug) ? values.slug : undefined,
    excerpt: text(values.excerpt),
    description: values.description,
    clientName: text(values.clientName),
    location: text(values.location),
    country: text(values.country),
    projectYear: values.projectYear === "" ? null : Number(values.projectYear),
    projectArea: text(values.projectArea),
    categoryId: values.categoryId ? Number(values.categoryId) : null,
    serviceIds: values.serviceIds,
    coverImageId: values.coverImageId,
    socialImageId: values.socialImageId,
    gallery: values.gallery.map((g) => ({ mediaId: g.mediaId, caption: text(g.caption) })),
    status,
    isFeatured: values.isFeatured,
    displayOrder: values.displayOrder,
    publishedAt: isNew || dirty.publishedAt ? fromDateTimeLocal(values.publishedAt) : undefined,
    seoTitle: text(values.seoTitle),
    seoDescription: text(values.seoDescription),
    canonicalUrl: text(values.canonicalUrl),
    ogTitle: text(values.ogTitle),
    ogDescription: text(values.ogDescription),
  };
}

function toImageRef(item: MediaItem): ImageRef {
  return { id: item.id, url: item.url, thumbnailUrl: item.thumbnailUrl, altText: item.altText, width: item.width, height: item.height };
}

export function ProjectForm({ project }: { project?: ProjectDetail }) {
  const router = useRouter();
  const save = useSaveProject(project?.id);
  const categories = useTaxonomyOptions("project-category");
  const services = useTaxonomyOptions("service");
  const isNew = !project;

  const [version, setVersion] = useState<number | null>(project?.version ?? null);
  const { can } = usePermissions();
  const canPublish = can("content:publish");
  const [cover, setCover] = useState<ImageRef | null>(project?.coverImage ?? null);
  const [social, setSocial] = useState<ImageRef | null>(project?.socialImage ?? null);
  const [picker, setPicker] = useState<"cover" | "social" | "gallery" | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  // Status comes from the server after each save, so the header actions always match what is live.
  const [savedStatus, setSavedStatus] = useState<ContentStatus>(project?.status ?? "draft");
  const isPublished = savedStatus === "published";

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaultsFrom(project) });
  const { isDirty, dirtyFields, isSubmitting } = form.formState;
  const title = useWatch({ control: form.control, name: "title" });
  const slug = useWatch({ control: form.control, name: "slug" });
  const excerpt = useWatch({ control: form.control, name: "excerpt" });
  const serviceIds = useWatch({ control: form.control, name: "serviceIds" });
  const gallery = useWatch({ control: form.control, name: "gallery" });
  const errors = form.formState.errors;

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
          expectedVersion: isNew ? undefined : version ?? undefined,
        });
        toast.success(confirmUnpublish ? "Moved to draft" : status === "published" ? (isPublished ? "Changes saved" : "Published") : "Draft saved");
        if (isNew) {
          router.replace(`/admin/portfolio/${saved.id}/edit`);
          return;
        }
        setVersion(saved.version);
        setSavedStatus(saved.status);
        setCover(saved.coverImage);
        setSocial(saved.socialImage);
        form.reset(defaultsFrom(saved));
      } catch (error) {
        setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof FormValues, e)) ?? "Could not save. Please try again.");
      }
    })();

  const onPicked = (item: MediaItem) => {
    if (picker === "cover") {
      form.setValue("coverImageId", item.id, { shouldDirty: true });
      setCover(toImageRef(item));
    } else if (picker === "social") {
      form.setValue("socialImageId", item.id, { shouldDirty: true });
      setSocial(toImageRef(item));
    } else if (picker === "gallery") {
      const current = form.getValues("gallery");
      form.setValue("gallery", [...current, { mediaId: item.id, caption: item.altText ?? "", thumbnailUrl: item.thumbnailUrl }], { shouldDirty: true });
    }
  };

  const toggleService = (id: number) => {
    const current = form.getValues("serviceIds");
    form.setValue("serviceIds", current.includes(id) ? current.filter((s) => s !== id) : [...current, id], { shouldDirty: true });
  };

  const moveGallery = (from: number, to: number) => {
    if (from === to || to < 0 || to >= gallery.length) return;
    const next = [...gallery];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    form.setValue("gallery", next, { shouldDirty: true });
  };

  const removeGallery = (index: number) => {
    form.setValue("gallery", gallery.filter((_, i) => i !== index), { shouldDirty: true });
  };

  const onDrop = (event: DragEvent, index: number) => {
    event.preventDefault();
    if (dragIndex !== null) moveGallery(dragIndex, index);
    setDragIndex(null);
  };

  const categoryItems: Record<string, string> = { none: "No category" };
  for (const c of categories.data ?? []) categoryItems[String(c.id)] = c.name;
  const busy = isSubmitting || save.isPending;

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6">
      <UnsavedChangesGuard dirty={isDirty} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" size="sm" render={<Link href="/admin/portfolio" />} className="w-fit">
          <ArrowLeft /> All projects
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          {project ? (
            <Button variant="outline" size="sm" render={<Link href={`/admin/portfolio/${project.id}/preview`} />}>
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
              title="Move this project to draft?"
              description="It will be removed from the public website. It disappears from listings and its public page stops working until you publish it again. Unsaved edits on this page are saved with this change."
              confirmLabel="Move to draft"
              destructive
              onConfirm={() => submit("draft", true)}
            />
          ) : null}
        </div>
      </div>

      <h1 className="text-xl font-semibold tracking-tight text-foreground">{isNew ? "New project" : "Edit project"}</h1>

      {formError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col gap-5">
              <Field label="Project title" htmlFor="project-title" error={errors.title?.message}>
                <Input id="project-title" {...form.register("title")} aria-invalid={!!errors.title} />
              </Field>
              <Field label="Slug" htmlFor="project-slug" error={errors.slug?.message} hint={isNew ? "Generated from the title if left empty." : "Changing the slug changes the public URL."}>
                <Input id="project-slug" {...form.register("slug")} aria-invalid={!!errors.slug} />
              </Field>
              <Field label="Summary" htmlFor="project-excerpt" error={errors.excerpt?.message} hint={`${excerpt.length}/1000`}>
                <Textarea id="project-excerpt" rows={3} {...form.register("excerpt")} />
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Description</span>
                <Controller
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <RichTextEditor value={field.value} onChange={(html) => field.onChange(html)} purpose="portfolio" placeholder="Describe the project…" />
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Project details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <Field label="Client" htmlFor="project-client" error={errors.clientName?.message}>
                <Input id="project-client" {...form.register("clientName")} />
              </Field>
              <Field label="Location" htmlFor="project-location" error={errors.location?.message}>
                <Input id="project-location" {...form.register("location")} />
              </Field>
              <Field label="Country" htmlFor="project-country" error={errors.country?.message}>
                <Input id="project-country" {...form.register("country")} />
              </Field>
              <Field label="Year" htmlFor="project-year" error={errors.projectYear?.message}>
                <Input id="project-year" inputMode="numeric" placeholder="2025" {...form.register("projectYear")} />
              </Field>
              <Field label="Area" htmlFor="project-area" error={errors.projectArea?.message} hint="For example: 12,000 m²">
                <Input id="project-area" {...form.register("projectArea")} />
              </Field>
              <Field label="Display order" htmlFor="project-order" error={errors.displayOrder?.message} hint="Lower numbers appear first.">
                <Input id="project-order" type="number" step={1} {...form.register("displayOrder", { valueAsNumber: true })} />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Gallery</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Drag images to reorder, or use the arrow buttons.</p>
                <Button type="button" variant="outline" size="sm" onClick={() => setPicker("gallery")}>
                  <ImagePlus /> Add image
                </Button>
              </div>
              {gallery.length === 0 ? (
                <p className="rounded-md border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">No gallery images yet.</p>
              ) : (
                <ol className="grid gap-3 sm:grid-cols-2">
                  {gallery.map((item, index) => (
                    <li
                      key={`${item.mediaId}-${index}`}
                      draggable
                      onDragStart={() => setDragIndex(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => onDrop(e, index)}
                      onDragEnd={() => setDragIndex(null)}
                      className="flex gap-3 rounded-lg border bg-background p-2"
                    >
                      <GripVertical className="mt-6 size-4 shrink-0 cursor-grab text-muted-foreground" aria-hidden />
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted">
                        {item.thumbnailUrl ? <Image src={item.thumbnailUrl} alt="" fill sizes="80px" unoptimized className="object-cover" /> : null}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <Input
                          aria-label={`Caption for image ${index + 1}`}
                          placeholder="Caption"
                          value={item.caption}
                          onChange={(e) => {
                            const next = gallery.map((g, i) => (i === index ? { ...g, caption: e.target.value } : g));
                            form.setValue("gallery", next, { shouldDirty: true });
                          }}
                        />
                        <div className="flex items-center gap-1">
                          <Button type="button" variant="ghost" size="icon-sm" aria-label={`Move image ${index + 1} up`} disabled={index === 0} onClick={() => moveGallery(index, index - 1)}>
                            <ArrowUp />
                          </Button>
                          <Button type="button" variant="ghost" size="icon-sm" aria-label={`Move image ${index + 1} down`} disabled={index === gallery.length - 1} onClick={() => moveGallery(index, index + 1)}>
                            <ArrowDown />
                          </Button>
                          <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove image ${index + 1}`} className="ml-auto text-destructive hover:text-destructive" onClick={() => removeGallery(index)}>
                            <X />
                          </Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {errors.gallery?.message ? <p role="alert" className="text-xs text-destructive">{errors.gallery.message}</p> : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Search & social</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <SeoFields form={form} slug={slug} urlPrefix="/portfolio/" fallbackTitle={title} fallbackDescription={excerpt} />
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
              <CardTitle className="text-base">Publishing</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <Field label="Status" hint={isPublished ? "Live on the public website. Use Move to draft to take it down." : "Use Save draft to keep it private, or Publish to make it public."}>
                <p className="text-sm text-foreground">{STATUS_LABELS[savedStatus]}</p>
              </Field>
              <Field label="Publish date" htmlFor="project-published-at" error={errors.publishedAt?.message} hint="Leave empty to publish immediately.">
                <Input id="project-published-at" type="datetime-local" {...form.register("publishedAt")} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" {...form.register("isFeatured")} />
                Feature this project
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cover image</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageSlot
                image={cover}
                onChoose={() => setPicker("cover")}
                onRemove={() => {
                  form.setValue("coverImageId", null, { shouldDirty: true });
                  setCover(null);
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
              <CardTitle className="text-base">Services</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {(services.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No services yet. Add them on the Services page.</p>
              ) : (
                (services.data ?? []).map((service) => (
                  <label key={service.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-primary" checked={serviceIds.includes(service.id)} onChange={() => toggleService(service.id)} />
                    {service.name}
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
        purpose="portfolio"
        title={picker === "gallery" ? "Add a gallery image" : picker === "social" ? "Choose a social share image" : "Choose a cover image"}
      />
    </form>
  );
}
