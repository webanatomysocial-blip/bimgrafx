import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectHero } from "@/components/website/projects/ProjectHero/ProjectHero";
import { ProjectOverview } from "@/components/website/projects/ProjectOverview/ProjectOverview";
import { RelatedProjects } from "@/components/website/projects/RelatedProjects/RelatedProjects";
import { getProject, getRelatedProjects } from "@/lib/cms/cached";
import { absoluteUrl, getSiteOrigin } from "@/lib/seo/config";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";

type ProjectPageProps = { params: Promise<{ slug: string }> };

// Projects render per request (CMS reads stay cached), as articles do. The global layout reads the URL, and Cache
// Components cannot prerender a dynamic route without static params, so the route opts out of instant-navigation validation.
export const instant = false;

// Project metadata comes from the project's own CMS SEO fields, then its title and excerpt. Unknown, unpublished or archived slugs are 404.
// Noindex is forced until the template is approved (see lib/website/routes.ts).
export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const envelope = await getProject(slug);
  if (!envelope) notFound();
  const project = envelope.data;
  const origin = getSiteOrigin();
  const image = project.socialImage ?? project.coverImage;
  const imageUrl = image?.url ? absoluteUrl(image.url, origin) : null;
  const canonical = project.canonicalUrl ?? (origin ? new URL(`/projects/${project.slug}`, origin).toString() : undefined);
  const description = project.seoDescription ?? project.excerpt ?? undefined;
  return {
    title: project.seoTitle ?? project.title,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: UNDER_DEVELOPMENT_ROBOTS,
    openGraph: {
      title: project.ogTitle ?? project.seoTitle ?? project.title,
      description: project.ogDescription ?? description,
      type: "article",
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const envelope = await getProject(slug);
  if (!envelope) notFound();
  const related = (await getRelatedProjects(slug))?.data ?? [];

  return (
    <>
      <ProjectHero project={envelope.data} />
      <ProjectOverview project={envelope.data} />
      <RelatedProjects projects={related} />
    </>
  );
}
