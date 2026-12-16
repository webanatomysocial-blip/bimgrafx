import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { InsightCard } from "@/components/website/insights/InsightCard/InsightCard";
import { insightDetail } from "@/content/website";
import type { BlogSummary } from "@/lib/api/types";
import Link from "next/link";
import styles from "./RelatedArticles.module.css";

// Up to four related published articles from the CMS. Hidden when there are none.
export function RelatedArticles({ posts }: { posts: readonly BlogSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <Section className={styles.section} label="More articles">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <h2 className={styles.title}>{insightDetail.relatedTitle}</h2>
          <Link href={insightDetail.relatedHref} className={styles.all}>
            {insightDetail.relatedLink}
          </Link>
        </div>
        <ul className={styles.grid}>
          {posts.map((post) => (
            <li key={post.id} className={styles.cell}>
              <InsightCard post={post} variant="plain" />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
