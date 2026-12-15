"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/client";
import { useResetSeoPage, useSaveSeoPage, useSeoPage } from "@/lib/api/hooks";
import type { ImageRef, MediaItem, SeoPageDetail } from "@/lib/api/types";
import { applyServerErrors, ErrorState, Field, LoadingRows, PageHeader } from "./common";
import { ImageSlot } from "./image-slot";
import { MediaPickerDialog } from "./media-picker";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";

const optionalUrl = z
  .string()
  .max(500, "Keep it under 500 characters")
  .refine((v) => v.trim() === "" || /^https?:\/\//i.test(v.trim()), "Must start with https:// (or http://)");

const schema = z.object({
  metaTitle: z.string().max(255, "Keep it under 255 characters"),
  metaDescription: z.string().max(320, "Keep it under 320 characters"),
  canonicalUrl: optionalUrl,
  indexing: z.enum(["default", "index", "noindex"]),
  following: z.enum(["default", "follow", "nofollow"]),
  ogTitle: z.string().max(255, "Keep it under 255 characters"),
  ogDescription: z.string().max(320, "Keep it under 320 characters"),
  ogImageId: z.number().nullable(),
  twitterTitle: z.string().max(255, "Keep it under 255 characters"),
  twitterDescription: z.string().max(320, "Keep it under 320 characters"),
  twitterImageId: z.number().nullable(),
  twitterCardType: z.enum(["default", "summary", "summary_large_image"]),
});
type FormValues = z.infer<typeof schema>;

const TITLE_GUIDE = 60;
const DESCRIPTION_GUIDE = 160;

function toFormValues(page: SeoPageDetail): FormValues {
  const o = page.overrides;
  return {
    metaTitle: o.metaTitle ?? "",
    metaDescription: o.metaDescription ?? "",
    canonicalUrl: o.canonicalUrl ?? "",
    indexing: o.robotsIndex === null ? "default" : o.robotsIndex ? "index" : "noindex",
    following: o.robotsFollow === null ? "default" : o.robotsFollow ? "follow" : "nofollow",
    ogTitle: o.ogTitle ?? "",
    ogDescription: o.ogDescription ?? "",
    ogImageId: o.ogImage?.id ?? null,
    twitterTitle: o.twitterTitle ?? "",
    twitterDescription: o.twitterDescription ?? "",
    twitterImageId: o.twitterImage?.id ?? null,
    twitterCardType: o.twitterCardType ?? "default",
  };
}

const blankToNull = (s: string) => (s.trim() === "" ? null : s.trim());

/** Describes what shows when a field is empty. The same fallbacks the public site uses. */
function DefaultHint({ label, value }: { label: string; value: string | null }) {
  return <span>{value ? `${label}: ${value}` : `${label}: none`}</span>;
}

/** The URL to draw a preview with, or null when the image has no public address. */
function previewSrc(image: ImageRef | null): string | null {
  return image?.thumbnailUrl ?? image?.url ?? null;
}

function SeoForm({ page }: { page: SeoPageDetail }) {
  const save = useSaveSeoPage(page.pageKey);
  const reset = useResetSeoPage(page.pageKey);
  const [formError, setFormError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [pickerFor, setPickerFor] = useState<"og" | "twitter" | null>(null);
  const [ogImage, setOgImage] = useState<ImageRef | null>(page.overrides.ogImage);
  const [twitterImage, setTwitterImage] = useState<ImageRef | null>(page.overrides.twitterImage);

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toFormValues(page) });
  const errors = form.formState.errors;
  const watched = useWatch({ control: form.control });

  // Browser reloads and tab closes also warn while there are unsaved edits.
  useEffect(() => {
    if (!form.formState.isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [form.formState.isDirty]);

  const defaults = page.defaults;
  const globals = page.globals;
  const previewTitle = (watched.metaTitle ?? "").trim() || defaults.title || globals.defaultSeoTitle || globals.siteName;
  const previewDescription = (watched.metaDescription ?? "").trim() || defaults.description || globals.defaultSeoDescription || "";
  const ogTitle = (watched.ogTitle ?? "").trim() || previewTitle;
  const ogDescription = (watched.ogDescription ?? "").trim() || previewDescription;
  const ogPreviewImage = ogImage ?? globals.defaultSocialImage;
  const twitterPreviewImage = twitterImage ?? ogPreviewImage;
  const twitterTitle = (watched.twitterTitle ?? "").trim() || ogTitle;
  const twitterDescription = (watched.twitterDescription ?? "").trim() || ogDescription;
  const cardType = watched.twitterCardType && watched.twitterCardType !== "default" ? watched.twitterCardType : twitterPreviewImage ? "summary_large_image" : "summary";

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    setConflict(false);
    try {
      await save.mutateAsync({
        expectedVersion: page.version,
        metaTitle: blankToNull(values.metaTitle),
        metaDescription: blankToNull(values.metaDescription),
        canonicalUrl: blankToNull(values.canonicalUrl),
        robotsIndex: values.indexing === "default" ? null : values.indexing === "index",
        robotsFollow: values.following === "default" ? null : values.following === "follow",
        ogTitle: blankToNull(values.ogTitle),
        ogDescription: blankToNull(values.ogDescription),
        ogImageId: values.ogImageId,
        twitterTitle: blankToNull(values.twitterTitle),
        twitterDescription: blankToNull(values.twitterDescription),
        twitterImageId: values.twitterImageId,
        twitterCardType: values.twitterCardType === "default" ? null : values.twitterCardType,
      });
      toast.success("SEO settings saved");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setConflict(true);
        return;
      }
      setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof FormValues, e)) ?? "Could not save the SEO settings.");
    }
  });

  const onReset = async () => {
    setFormError(null);
    setConflict(false);
    try {
      await reset.mutateAsync(page.version);
      toast.success("Reset to the default SEO settings");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      else setFormError(error instanceof Error ? error.message : "Could not reset the SEO settings.");
    }
  };

  const pick = (item: MediaItem) => {
    if (pickerFor === "og") {
      setOgImage(item);
      form.setValue("ogImageId", item.id, { shouldDirty: true });
    } else if (pickerFor === "twitter") {
      setTwitterImage(item);
      form.setValue("twitterImageId", item.id, { shouldDirty: true });
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <UnsavedChangesGuard dirty={form.formState.isDirty} />
      <PageHeader
        title={`SEO: ${page.name}`}
        description={`Route ${page.path}. ${page.status === "planned" ? "This page is planned: its settings are saved but it is not public or in the sitemap yet." : "Changes appear on the public page after a short refresh."}`}
        actions={
          <>
            <Button type="button" variant="ghost" size="sm" render={<Link href="/admin/seo" />}>
              <ArrowLeft /> All pages
            </Button>
            <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
              {save.isPending ? "Saving..." : "Save changes"}
            </Button>
          </>
        }
      />

      {conflict ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          <span>These SEO settings were changed in another session. Reload them before saving again.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </div>
      ) : null}
      {formError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-4 text-xs text-muted-foreground">
        <span>
          Status: <strong className="font-medium text-foreground">{page.hasOverrides ? "Custom SEO" : "Using defaults"}</strong>
          {page.updatedAt ? ` · Last saved ${new Date(page.updatedAt).toLocaleString("en-GB")}` : ""}
        </span>
        <span>
          Empty fields fall back to the page default, then to the site-wide SEO setting. Recommended lengths are guidance, not limits.
        </span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">General SEO</CardTitle>
          <CardDescription>The title and description search engines show for this page.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="rounded-lg border p-4" aria-label="Search result preview">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Search preview</p>
            <p className="mt-2 truncate text-base text-[#1a0dab]">{previewTitle}</p>
            <p className="truncate text-xs text-emerald-700">{page.path}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{previewDescription || "No description. Search engines will choose a snippet."}</p>
          </div>

          <Field
            label="Meta title"
            htmlFor="seo-meta-title"
            error={errors.metaTitle?.message}
            hint={
              <span className="flex flex-wrap justify-between gap-2">
                <DefaultHint label="Default" value={defaults.title} />
                <span>
                  {(watched.metaTitle ?? "").length}/{TITLE_GUIDE} recommended
                </span>
              </span>
            }
          >
            <Input id="seo-meta-title" aria-invalid={!!errors.metaTitle} {...form.register("metaTitle")} />
          </Field>

          <Field
            label="Meta description"
            htmlFor="seo-meta-description"
            error={errors.metaDescription?.message}
            hint={
              <span className="flex flex-wrap justify-between gap-2">
                <DefaultHint label="Default" value={defaults.description} />
                <span>
                  {(watched.metaDescription ?? "").length}/{DESCRIPTION_GUIDE} recommended
                </span>
              </span>
            }
          >
            <Textarea id="seo-meta-description" rows={3} aria-invalid={!!errors.metaDescription} {...form.register("metaDescription")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Social sharing</CardTitle>
          <CardDescription>What appears when the page is shared. Empty fields use the general SEO values above.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Open Graph title" htmlFor="og-title" error={errors.ogTitle?.message} hint={`Empty uses: ${previewTitle}`}>
              <Input id="og-title" aria-invalid={!!errors.ogTitle} {...form.register("ogTitle")} />
            </Field>
            <Field label="Open Graph description" htmlFor="og-description" error={errors.ogDescription?.message} hint="Empty uses the meta description">
              <Input id="og-description" aria-invalid={!!errors.ogDescription} {...form.register("ogDescription")} />
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Open Graph image</span>
              <ImageSlot
                image={ogImage}
                onChoose={() => setPickerFor("og")}
                onRemove={() => {
                  setOgImage(null);
                  form.setValue("ogImageId", null, { shouldDirty: true });
                }}
              />
              {!ogImage ? <p className="text-xs text-muted-foreground">{globals.defaultSocialImage ? "Uses the default social image." : "No default social image is set in Settings."}</p> : null}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Twitter / X title" htmlFor="twitter-title" error={errors.twitterTitle?.message} hint="Empty uses the Open Graph title">
              <Input id="twitter-title" aria-invalid={!!errors.twitterTitle} {...form.register("twitterTitle")} />
            </Field>
            <Field label="Twitter / X description" htmlFor="twitter-description" error={errors.twitterDescription?.message} hint="Empty uses the Open Graph description">
              <Input id="twitter-description" aria-invalid={!!errors.twitterDescription} {...form.register("twitterDescription")} />
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Twitter / X image</span>
              <ImageSlot
                image={twitterImage}
                onChoose={() => setPickerFor("twitter")}
                onRemove={() => {
                  setTwitterImage(null);
                  form.setValue("twitterImageId", null, { shouldDirty: true });
                }}
              />
              {!twitterImage ? <p className="text-xs text-muted-foreground">Empty uses the Open Graph image.</p> : null}
            </div>
            <Field label="Card type" htmlFor="twitter-card-type" hint={`Resolved: ${cardType === "summary_large_image" ? "large image" : "small image"} card`}>
              <Select value={watched.twitterCardType ?? "default"} onValueChange={(value) => form.setValue("twitterCardType", value as FormValues["twitterCardType"], { shouldDirty: true })}>
                <SelectTrigger id="twitter-card-type" aria-label="Twitter card type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Automatic</SelectItem>
                  <SelectItem value="summary">Small image</SelectItem>
                  <SelectItem value="summary_large_image">Large image</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-[minmax(0,1fr)] lg:grid-cols-2" aria-label="Social sharing preview">
            <div className="flex flex-col gap-2 rounded-md border bg-background p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Open Graph preview</p>
              {previewSrc(ogPreviewImage) ? (
                <div className="relative aspect-[1.91/1] overflow-hidden rounded bg-muted">
                  <Image src={previewSrc(ogPreviewImage)!} alt="" fill sizes="360px" unoptimized className="object-cover" />
                </div>
              ) : (
                <div className="flex aspect-[1.91/1] items-center justify-center rounded bg-muted text-xs text-muted-foreground">No image</div>
              )}
              <p className="truncate text-sm font-medium">{ogTitle}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{ogDescription}</p>
            </div>
            <div className="flex flex-col gap-2 rounded-md border bg-background p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Twitter / X preview ({cardType === "summary_large_image" ? "large" : "small"})</p>
              {previewSrc(twitterPreviewImage) ? (
                <div className={cardType === "summary_large_image" ? "relative aspect-[1.91/1] overflow-hidden rounded bg-muted" : "relative size-20 overflow-hidden rounded bg-muted"}>
                  <Image src={previewSrc(twitterPreviewImage)!} alt="" fill sizes="360px" unoptimized className="object-cover" />
                </div>
              ) : (
                <div className="flex aspect-[1.91/1] items-center justify-center rounded bg-muted text-xs text-muted-foreground">No image</div>
              )}
              <p className="truncate text-sm font-medium">{twitterTitle}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{twitterDescription}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Advanced</CardTitle>
          <CardDescription>Indexing and link handling. Leave these on the default unless you have a reason to change them.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Canonical URL"
            htmlFor="canonical-url"
            error={errors.canonicalUrl?.message}
            hint="Only for a page that copies another. Must be on the production site. Empty uses this page's own address."
            className="sm:col-span-2"
          >
            <Input id="canonical-url" type="url" placeholder="https://" aria-invalid={!!errors.canonicalUrl} {...form.register("canonicalUrl")} />
          </Field>
          <Field label="Indexing" htmlFor="robots-index" hint={`Default: ${defaults.indexable ? "index" : "noindex"}`}>
            <Select value={watched.indexing ?? "default"} onValueChange={(value) => form.setValue("indexing", value as FormValues["indexing"], { shouldDirty: true })}>
              <SelectTrigger id="robots-index" aria-label="Indexing">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="index">Index (show in search)</SelectItem>
                <SelectItem value="noindex">Noindex (hide from search)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Links" htmlFor="robots-follow" hint={`Default: ${defaults.follow ? "follow" : "nofollow"}`}>
            <Select value={watched.following ?? "default"} onValueChange={(value) => form.setValue("following", value as FormValues["following"], { shouldDirty: true })}>
              <SelectTrigger id="robots-follow" aria-label="Link following">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="follow">Follow links</SelectItem>
                <SelectItem value="nofollow">Do not follow links</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {page.hasOverrides ? (
          <AlertDialog>
            <AlertDialogTrigger disabled={reset.isPending} nativeButton render={<Button type="button" variant="outline" />}>
              <RotateCcw /> Reset to defaults
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset SEO settings for {page.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes every custom SEO value for this page, so it goes back to the defaults. The page itself is not changed or removed.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onReset}>Reset</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
          {save.isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>

      <MediaPickerDialog open={pickerFor !== null} onOpenChange={(open) => !open && setPickerFor(null)} onSelect={pick} purpose="portfolio" title="Choose a social image" />
    </form>
  );
}

export function SeoPageEditor({ pageKey }: { pageKey: string }) {
  const page = useSeoPage(pageKey);
  if (page.isPending) return <LoadingRows rows={8} />;
  if (page.isError) {
    const notFound = page.error instanceof ApiError && page.error.status === 404;
    return notFound ? (
      <ErrorState error={new Error("This page is not in the SEO registry.")} />
    ) : (
      <ErrorState error={page.error} onRetry={() => page.refetch()} />
    );
  }
  // Keyed by version: after a save or reset the form starts again from the server values.
  return <SeoForm key={`${page.data.pageKey}-${page.data.version}`} page={page.data} />;
}
