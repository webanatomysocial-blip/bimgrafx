"use client";

import { useWatch, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "./common";

/** Shared SEO / social fields for blog and portfolio forms. Field names must match the backend seoFields schema. */
export function SeoFields<T extends FieldValues>({
  form,
  slug,
  urlPrefix,
  fallbackTitle,
  fallbackDescription,
}: {
  form: UseFormReturn<T>;
  slug: string;
  urlPrefix: string;
  fallbackTitle: string;
  fallbackDescription: string;
}) {
  const { register, control, formState } = form;
  const watched = useWatch({ control }) as Record<string, unknown>;
  const errors = formState.errors as Record<string, { message?: string } | undefined>;
  const value = (name: string) => String(watched[name] ?? "");
  const error = (name: string) => errors[name]?.message;

  const seoTitle = value("seoTitle") || fallbackTitle;
  const seoDescription = value("seoDescription") || fallbackDescription;
  const titleLength = value("seoTitle").length;
  const descriptionLength = value("seoDescription").length;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Search preview</p>
        <p className="mt-2 truncate text-base text-[#1a0dab]">{seoTitle || "Untitled"}</p>
        <p className="truncate text-xs text-emerald-700">
          {urlPrefix}
          {slug || "your-slug"}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{seoDescription || "A short description appears here."}</p>
      </div>

      <Field
        label="SEO title"
        htmlFor="seo-title"
        error={error("seoTitle")}
        hint={`${titleLength}/60 characters recommended. Empty uses the post title.`}
      >
        <Input id="seo-title" {...register("seoTitle" as Path<T>)} aria-invalid={!!error("seoTitle")} />
      </Field>

      <Field
        label="Meta description"
        htmlFor="seo-description"
        error={error("seoDescription")}
        hint={`${descriptionLength}/160 characters recommended`}
      >
        <Textarea id="seo-description" rows={3} {...register("seoDescription" as Path<T>)} aria-invalid={!!error("seoDescription")} />
      </Field>

      <Field label="Canonical URL" htmlFor="canonical-url" error={error("canonicalUrl")} hint="Only set when this page is a copy of another. Must start with https://">
        <Input id="canonical-url" type="url" placeholder="https://" {...register("canonicalUrl" as Path<T>)} aria-invalid={!!error("canonicalUrl")} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Social (Open Graph) title" htmlFor="og-title" error={error("ogTitle")}>
          <Input id="og-title" {...register("ogTitle" as Path<T>)} aria-invalid={!!error("ogTitle")} />
        </Field>
        <Field label="Social description" htmlFor="og-description" error={error("ogDescription")}>
          <Input id="og-description" {...register("ogDescription" as Path<T>)} aria-invalid={!!error("ogDescription")} />
        </Field>
      </div>
    </div>
  );
}
