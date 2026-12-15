"use client";

import Image from "next/image";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMediaDetail, useSaveSettings, useSettings } from "@/lib/api/hooks";
import type { MediaItem, SettingsValues } from "@/lib/api/types";
import { applyServerErrors, ErrorState, Field, LoadingRows, PageHeader } from "./common";
import { MediaPickerDialog } from "./media-picker";

/** Only the token itself, as the search engine shows it. Blank means "no verification". */
const verificationToken = z
  .string()
  .max(128)
  .refine((v) => v.trim() === "" || /^[A-Za-z0-9_-]{8,128}$/.test(v.trim()), "Use only the token: 8 to 128 letters, numbers, hyphens or underscores");

const schema = z.object({
  siteName: z.string().trim().min(1, "Enter a site name").max(150),
  siteDescription: z.string().max(500),
  contactEmail: z.string().max(191).refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email address"),
  contactPhone: z.string().max(50),
  officeAddress: z.string().max(500),
  socialLinks: z
    .array(
      z.object({
        label: z.string().max(50),
        url: z.string().max(500),
      }),
    )
    .max(10, "Up to 10 social links"),
  defaultSeoTitle: z.string().max(255),
  defaultSeoDescription: z.string().max(320),
  defaultSocialImageId: z.number().nullable(),
  defaultLogoId: z.number().nullable(),
  googleSiteVerification: verificationToken,
  bingSiteVerification: verificationToken,
  blogPageSize: z.number({ message: "Enter a number" }).int().min(3, "Between 3 and 50").max(50, "Between 3 and 50"),
  portfolioPageSize: z.number({ message: "Enter a number" }).int().min(3, "Between 3 and 50").max(50, "Between 3 and 50"),
});
type FormValues = z.infer<typeof schema>;

function toFormValues(s: SettingsValues): FormValues {
  return {
    siteName: s.siteName,
    siteDescription: s.siteDescription ?? "",
    contactEmail: s.contactEmail ?? "",
    contactPhone: s.contactPhone ?? "",
    officeAddress: s.officeAddress ?? "",
    socialLinks: s.socialLinks,
    defaultSeoTitle: s.defaultSeoTitle ?? "",
    defaultSeoDescription: s.defaultSeoDescription ?? "",
    defaultSocialImageId: s.defaultSocialImageId,
    defaultLogoId: s.defaultLogoId,
    googleSiteVerification: s.googleSiteVerification ?? "",
    bingSiteVerification: s.bingSiteVerification ?? "",
    blogPageSize: s.blogPageSize,
    portfolioPageSize: s.portfolioPageSize,
  };
}

/** One default-image picker: the stored id is resolved to a preview through the media detail endpoint. */
function DefaultImage({ id, label, onChange }: { id: number | null; label: string; onChange: (id: number | null) => void }) {
  const [open, setOpen] = useState(false);
  const media = useMediaDetail(id);
  const preview = media.data?.thumbnailUrl ?? null;
  const pick = (item: MediaItem) => onChange(item.id);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      {preview ? (
        <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-md border bg-muted">
          <Image src={preview} alt={media.data?.altText ?? ""} fill sizes="320px" unoptimized className="object-contain" />
        </div>
      ) : (
        <div className="flex aspect-video w-full max-w-xs items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">Not set</div>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <ImagePlus /> {id ? "Replace" : "Choose image"}
        </Button>
        {id ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            <X /> Remove
          </Button>
        ) : null}
      </div>
      <MediaPickerDialog open={open} onOpenChange={setOpen} onSelect={pick} purpose="blog" title={label} />
    </div>
  );
}

function SettingsForm({ settings }: { settings: SettingsValues }) {
  const save = useSaveSettings();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toFormValues(settings) });
  const defaultSocialImageId = useWatch({ control: form.control, name: "defaultSocialImageId" });
  const defaultLogoId = useWatch({ control: form.control, name: "defaultLogoId" });
  const links = useFieldArray({ control: form.control, name: "socialLinks" });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const text = (s: string) => (s.trim() === "" ? null : s.trim());
    try {
      const saved = await save.mutateAsync({
        siteName: values.siteName.trim(),
        siteDescription: text(values.siteDescription),
        contactEmail: text(values.contactEmail),
        contactPhone: text(values.contactPhone),
        officeAddress: text(values.officeAddress),
        // Rows with an empty URL are dropped rather than rejected, so a removed row can be left blank.
        socialLinks: values.socialLinks.filter((l) => l.url.trim() !== "").map((l) => ({ label: l.label.trim(), url: l.url.trim() })),
        defaultSeoTitle: text(values.defaultSeoTitle),
        defaultSeoDescription: text(values.defaultSeoDescription),
        defaultSocialImageId: values.defaultSocialImageId,
        defaultLogoId: values.defaultLogoId,
        googleSiteVerification: text(values.googleSiteVerification),
        bingSiteVerification: text(values.bingSiteVerification),
        blogPageSize: values.blogPageSize,
        portfolioPageSize: values.portfolioPageSize,
      });
      form.reset(toFormValues(saved));
      toast.success("Settings saved");
    } catch (error) {
      setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof FormValues, e)) ?? "Could not save settings.");
    }
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <PageHeader
        title="Settings"
        description="Site details and defaults used across the public website."
        actions={
          <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
            Save settings
          </Button>
        }
      />
      {formError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Site</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field label="Site name" htmlFor="site-name" error={errors.siteName?.message}>
            <Input id="site-name" {...form.register("siteName")} />
          </Field>
          <Field label="Contact email" htmlFor="contact-email" error={errors.contactEmail?.message}>
            <Input id="contact-email" type="email" {...form.register("contactEmail")} />
          </Field>
          <Field label="Site description" htmlFor="site-description" error={errors.siteDescription?.message} className="sm:col-span-2">
            <Textarea id="site-description" rows={2} {...form.register("siteDescription")} />
          </Field>
          <Field label="Phone" htmlFor="contact-phone" error={errors.contactPhone?.message}>
            <Input id="contact-phone" {...form.register("contactPhone")} />
          </Field>
          <Field label="Office address" htmlFor="office-address" error={errors.officeAddress?.message}>
            <Input id="office-address" {...form.register("officeAddress")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Social links</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {links.fields.length === 0 ? <p className="text-sm text-muted-foreground">No social links yet.</p> : null}
          {links.fields.map((field, index) => (
            <div key={field.id} className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
              <Input aria-label={`Social link ${index + 1} label`} placeholder="Label" {...form.register(`socialLinks.${index}.label`)} />
              <Input aria-label={`Social link ${index + 1} URL`} placeholder="https://" {...form.register(`socialLinks.${index}.url`)} />
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove social link ${index + 1}`} onClick={() => links.remove(index)}>
                <Trash2 />
              </Button>
            </div>
          ))}
          {errors.socialLinks?.message ? <p role="alert" className="text-xs text-destructive">{errors.socialLinks.message}</p> : null}
          <div>
            <Button type="button" variant="outline" size="sm" disabled={links.fields.length >= 10} onClick={() => links.append({ label: "", url: "" })}>
              <Plus /> Add link
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Default search and social</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field label="Default SEO title" htmlFor="default-seo-title" error={errors.defaultSeoTitle?.message} hint="Used when a page has no SEO title of its own.">
            <Input id="default-seo-title" {...form.register("defaultSeoTitle")} />
          </Field>
          <Field label="Default meta description" htmlFor="default-seo-description" error={errors.defaultSeoDescription?.message}>
            <Textarea id="default-seo-description" rows={2} {...form.register("defaultSeoDescription")} />
          </Field>
          <DefaultImage id={defaultSocialImageId} label="Default social share image" onChange={(id) => form.setValue("defaultSocialImageId", id, { shouldDirty: true })} />
          <DefaultImage id={defaultLogoId} label="Logo" onChange={(id) => form.setValue("defaultLogoId", id, { shouldDirty: true })} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search engine verification</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Google Search Console token"
            htmlFor="google-verification"
            error={errors.googleSiteVerification?.message}
            hint="Only the content value from the verification meta tag, not the whole tag."
          >
            <Input id="google-verification" autoComplete="off" spellCheck={false} {...form.register("googleSiteVerification")} />
          </Field>
          <Field label="Bing token" htmlFor="bing-verification" error={errors.bingSiteVerification?.message} hint="Only the content value from the msvalidate.01 meta tag.">
            <Input id="bing-verification" autoComplete="off" spellCheck={false} {...form.register("bingSiteVerification")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Listing pages</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field label="Blogs per page" htmlFor="blog-page-size" error={errors.blogPageSize?.message}>
            <Input id="blog-page-size" type="number" min={3} max={50} {...form.register("blogPageSize", { valueAsNumber: true })} />
          </Field>
          <Field label="Projects per page" htmlFor="portfolio-page-size" error={errors.portfolioPageSize?.message}>
            <Input id="portfolio-page-size" type="number" min={3} max={50} {...form.register("portfolioPageSize", { valueAsNumber: true })} />
          </Field>
        </CardContent>
      </Card>
    </form>
  );
}

export function SettingsPage() {
  const settings = useSettings();
  if (settings.isPending) return <LoadingRows rows={8} />;
  if (settings.isError) return <ErrorState error={settings.error} onRetry={() => settings.refetch()} />;
  return <SettingsForm settings={settings.data} />;
}
