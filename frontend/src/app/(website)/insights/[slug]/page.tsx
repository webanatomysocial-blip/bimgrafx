import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleContent } from "@/components/website/insights/ArticleContent/ArticleContent";
import { ArticleHero } from "@/components/website/insights/ArticleHero/ArticleHero";
import { RelatedArticles } from "@/components/website/insights/RelatedArticles/RelatedArticles";
import { getBlog, getRelatedBlogs } from "@/lib/cms/cached";
import { absoluteUrl, getSiteOrigin } from "@/lib/seo/config";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";

type ArticlePageProps = { params: Promise<{ slug: string }> };

// Articles render per request (CMS reads stay cached). Cache Components needs at least one static param to prerender
// this route, and the global layout reads the URL, so the route opts out of instant-navigation validation.
export const instant = false;

// Article metadata comes from the article's own CMS SEO fields, then its title and excerpt. Unknown or unpublished slugs are 404.
// Noindex is forced until the template is approved (see lib/website/routes.ts).
export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const envelope = await getBlog(slug);
  if (!envelope) notFound();
  const post = envelope.data;
  const origin = getSiteOrigin();
  const image = post.socialImage ?? post.featuredImage;
  const imageUrl = image?.url ? absoluteUrl(image.url, origin) : null;
  const canonical = post.canonicalUrl ?? (origin ? new URL(`/insights/${post.slug}`, origin).toString() : undefined);
  const description = post.seoDescription ?? post.excerpt ?? undefined;
  return {
    title: post.seoTitle ?? post.title,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: UNDER_DEVELOPMENT_ROBOTS,
    openGraph: {
      title: post.ogTitle ?? post.seoTitle ?? post.title,
      description: post.ogDescription ?? description,
      type: "article",
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
  };
}

export default async function InsightArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const envelope = await getBlog(slug);
  if (!envelope) notFound();
  const post = envelope.data;
  const related = (await getRelatedBlogs(slug, 4))?.data ?? [];

  return (
    <>
      <ArticleHero post={post} />
      <ArticleContent post={post} />
      <RelatedArticles posts={related} />
    </>
  );
}
