"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminProject } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { ErrorState, LoadingRows, PageHeader, StatusBadge } from "./common";
import { ProjectForm } from "./project-form";

function useProjectId() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function ProjectEditPage() {
  const id = useProjectId();
  const project = useAdminProject(id);

  if (id === null) return <ErrorState error={new Error("This project link is not valid.")} />;
  if (project.isPending) return <LoadingRows rows={8} />;
  if (project.isError) return <ErrorState error={project.error} onRetry={() => project.refetch()} />;
  return <ProjectForm key={project.data.id} project={project.data} />;
}

export function ProjectNewPage() {
  return <ProjectForm />;
}

/** Shows the last saved version of a project, using the same HTML the public site receives. */
export function ProjectPreviewPage() {
  const id = useProjectId();
  const project = useAdminProject(id);

  if (id === null) return <ErrorState error={new Error("This project link is not valid.")} />;
  if (project.isPending) return <LoadingRows rows={6} />;
  if (project.isError) return <ErrorState error={project.error} onRetry={() => project.refetch()} />;

  const p = project.data;
  const facts = [p.clientName, p.location, p.country, p.projectYear, p.projectArea].filter((v) => v !== null && v !== "");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Preview"
        description="Shows the last saved version. Unsaved changes are not included."
        actions={
          <Button variant="outline" render={<Link href={`/admin/portfolio/${p.id}/edit`} />}>
            <Pencil /> Edit
          </Button>
        }
      />
      <Button variant="ghost" size="sm" render={<Link href="/admin/portfolio" />} className="w-fit">
        <ArrowLeft /> All projects
      </Button>
      <article className="mx-auto w-full max-w-4xl rounded-lg border bg-background p-6 md:p-10">
        <StatusBadge status={p.status} />
        <h2 className="mt-4 text-3xl font-semibold tracking-tight">{p.title}</h2>
        {p.excerpt ? <p className="mt-3 text-lg text-muted-foreground">{p.excerpt}</p> : null}
        {facts.length > 0 ? <p className="mt-3 text-sm text-muted-foreground">{facts.join(" · ")}</p> : null}
        <p className="mt-1 text-xs text-muted-foreground">Published {formatDate(p.publishedAt)}</p>
        {p.coverImage?.url ? (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-lg bg-muted">
            <Image src={p.coverImage.url} alt={p.coverImage.altText ?? ""} fill unoptimized sizes="(min-width: 768px) 56rem, 100vw" className="object-cover" />
          </div>
        ) : null}
        {/* Content is sanitised by the API on save, the same HTML the public site renders. */}
        <div className="rte-content mt-8" dangerouslySetInnerHTML={{ __html: p.description }} />
        {p.gallery.length > 0 ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {p.gallery.map((item) => (
              <figure key={item.id} className="flex flex-col gap-2">
                {item.url ? (
                  <div className="relative aspect-4/3 overflow-hidden rounded-md bg-muted">
                    <Image src={item.url} alt={item.altText ?? item.caption ?? ""} fill unoptimized sizes="(min-width: 640px) 25rem, 100vw" className="object-cover" />
                  </div>
                ) : null}
                {item.caption ? <figcaption className="text-sm text-muted-foreground">{item.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        ) : null}
      </article>
    </div>
  );
}
