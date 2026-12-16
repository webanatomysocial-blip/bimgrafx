import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { insightsList } from "@/content/website";
import { getBlogs } from "@/lib/cms/cached";
import { getSiteSettings } from "@/lib/website/site-settings";
import { InsightsLoadMore } from "./InsightsLoadMore";
import styles from "./InsightsList.module.css";

// Published articles only: the API returns no drafts or archived posts. The first page renders here; more load on request.
// A CMS read that fails throws, so the route's error boundary shows the error state.
export async function InsightsList() {
  const settings = await getSiteSettings();
  const pageSize = settings?.blogPageSize ?? insightsList.defaultPageSize;
  const envelope = await getBlogs({ page: 1, limit: pageSize });
  const posts = envelope?.data ?? [];
  const totalPages = envelope?.pagination?.totalPages ?? 1;

  return (
    <Section className={styles.section} label="Articles">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <h2 className={styles.title}>{insightsList.title}</h2>
          <p className={styles.intro}>{insightsList.intro}</p>
        </div>
        {posts.length === 0 ? (
          <p className={styles.empty} role="status">
            {insightsList.empty}
          </p>
        ) : (
          <InsightsLoadMore initialPosts={posts} initialTotalPages={totalPages} pageSize={pageSize} />
        )}
      </Container>
    </Section>
  );
}

// Shown while the articles load: the same grid, with empty tiles, so the layout does not move.
export function InsightsListSkeleton() {
  return (
    <Section className={styles.section} label="Articles loading">
      <Container variant="wide" className={styles.inner}>
        <ul className={styles.grid} aria-hidden="true">
          {Array.from({ length: insightsList.defaultPageSize }, (_, index) => (
            <li key={index} className={styles.skeleton} />
          ))}
        </ul>
      </Container>
    </Section>
  );
}
