"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminBlog } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { BlogForm } from "./blog-form";
import { ErrorState, LoadingRows, PageHeader, StatusBadge } from "./common";

function useBlogId() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function BlogEditPage() {
  const id = useBlogId();
  const blog = useAdminBlog(id);

  if (id === null) return <ErrorState error={new Error("This blog link is not valid.")} />;
  if (blog.isPending) return <LoadingRows rows={8} />;
  if (blog.isError) return <ErrorState error={blog.error} onRetry={() => blog.refetch()} />;
  return <BlogForm key={blog.data.id} blog={blog.data} />;
}

export function BlogNewPage() {
  return <BlogForm />;
}

/** Renders the saved version of a post (not unsaved edits), using the same HTML the public site receives. */
export function BlogPreviewPage() {
  const id = useBlogId();
  const blog = useAdminBlog(id);

  if (id === null) return <ErrorState error={new Error("This blog link is not valid.")} />;
  if (blog.isPending) return <LoadingRows rows={6} />;
  if (blog.isError) return <ErrorState error={blog.error} onRetry={() => blog.refetch()} />;

  const b = blog.data;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Preview"
        description="Shows the last saved version. Unsaved changes are not included."
        actions={
          <Button variant="outline" render={<Link href={`/admin/blogs/${b.id}/edit`} />}>
            <Pencil /> Edit
          </Button>
        }
      />
      <Button variant="ghost" size="sm" render={<Link href="/admin/blogs" />} className="w-fit">
        <ArrowLeft /> All blogs
      </Button>
      <article className="mx-auto w-full max-w-3xl rounded-lg border bg-background p-6 md:p-10">
        <StatusBadge status={b.status} />
        <h2 className="mt-4 text-3xl font-semibold tracking-tight">{b.title}</h2>
        {b.excerpt ? <p className="mt-3 text-lg text-muted-foreground">{b.excerpt}</p> : null}
        <p className="mt-3 text-sm text-muted-foreground">
          {formatDate(b.publishedAt)} · {b.readingTimeMinutes ?? 0} min read
        </p>
        {b.featuredImage?.url ? (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-lg bg-muted">
            <Image src={b.featuredImage.url} alt={b.featuredImage.altText ?? ""} fill unoptimized sizes="(min-width: 768px) 48rem, 100vw" className="object-cover" />
          </div>
        ) : null}
        {/* Content is sanitised by the API on save, the same HTML the public site renders. */}
        <div className="rte-content mt-8" dangerouslySetInnerHTML={{ __html: b.content }} />
      </article>
    </div>
  );
}
