import { Container } from "@/components/website/shared/Container/Container";
import { ArticleBody } from "@/components/website/insights/ArticleBody/ArticleBody";
import { ArticleMeta } from "@/components/website/insights/ArticleMeta/ArticleMeta";
import type { BlogDetail } from "@/lib/api/types";
import styles from "./ArticleContent.module.css";

// Meta row and article text in the 25% to 75% column, as on the reference.
export function ArticleContent({ post }: { post: BlogDetail }) {
  return (
    <section className={styles.section} aria-label="Article">
      <Container variant="wide" className={styles.inner}>
        <div className={styles.column}>
          <ArticleMeta post={post} />
          <div className={styles.body}>
            <ArticleBody html={post.content} />
          </div>
        </div>
      </Container>
    </section>
  );
}
