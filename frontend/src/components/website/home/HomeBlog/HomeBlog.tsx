import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animations/Reveal/Reveal";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { blogCopy } from "@/content/website";
import type { BlogSummary } from "@/lib/api/types";
import { getBlogs } from "@/lib/cms/cached";
import { readCms } from "@/lib/cms/fallback";
import { formatPublicDate } from "@/lib/website/format-date";
import styles from "./HomeBlog.module.css";

// Latest published articles from the blog CMS (newest first, as the Insights page sorts them). Drafts and scheduled
// posts never appear: the public API filters them. Each card links to its article; "All articles" goes to /insights.
// During a temporary CMS outage the section is left out for that request (never shown as "no posts").
export async function HomeBlog() {
  const read = await readCms("latest insights", () => getBlogs({ limit: 4 }));
  if (read.status === "unavailable") return null;
  const posts: BlogSummary[] = read.value?.data ?? [];

  return (
    <Section className={styles.section} label={blogCopy.eyebrow}>
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <SectionLabel>{blogCopy.eyebrow}</SectionLabel>
          <Reveal variant="opacity" className={styles.titleFrame}>
            <h2 className={styles.title}>{blogCopy.title}</h2>
          </Reveal>
          <p className={styles.lead}>{blogCopy.description}</p>
          <Button href={blogCopy.ctaHref} variant="link" className={styles.cta}>
            {blogCopy.ctaLabel}
          </Button>
        </div>
        {posts.length === 0 ? (
          <p className={styles.empty} role="status">
            No articles are published yet.
          </p>
        ) : (
          <ul className={styles.grid}>
            {posts.map((post) => {
              const image = post.featuredImage?.url ? post.featuredImage : null;
              return (
                <li key={post.id} className={styles.card}>
                  <Link href={`/insights/${post.slug}`} className={styles.link}>
                    {image ? (
                      <Image
                        src={image.url!}
                        alt={image.altText ?? ""}
                        fill
                        sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 340px"
                        className={styles.image}
                      />
                    ) : null}
                    <div className={styles.shade} aria-hidden="true" />
                    <div className={styles.text}>
                      {post.publishedAt ? <time dateTime={post.publishedAt} className={styles.date}>{formatPublicDate(post.publishedAt)}</time> : <span />}
                      <h3 className={styles.cardTitle}>{post.title}</h3>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </Section>
  );
}
