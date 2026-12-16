import styles from "./ArticleBody.module.css";

// Article HTML as stored by the CMS. The backend sanitises rich text when a post is saved (backend/src/utils/sanitize.ts),
// and the public API returns that stored value only, so it is rendered without a second pass.
export function ArticleBody({ html }: { html: string }) {
  if (!html.trim()) return null;
  return <div className={styles.body} dangerouslySetInnerHTML={{ __html: html }} />;
}
