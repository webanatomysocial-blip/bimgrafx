import type { BlogDetail } from "@/lib/api/types";
import { insightDetail } from "@/content/website";
import { formatPublicDate } from "@/lib/website/format-date";
import styles from "./ArticleMeta.module.css";

// Date, reading time, category and tags. Each item is shown only when the CMS has a value.
export function ArticleMeta({ post }: { post: BlogDetail }) {
  const date = formatPublicDate(post.publishedAt);
  const items: { label: string; value: string }[] = [];
  if (date) items.push({ label: insightDetail.dateLabel, value: date });
  if (post.readingTimeMinutes) items.push({ label: insightDetail.timeLabel, value: insightDetail.readingTime(post.readingTimeMinutes) });
  if (post.category) items.push({ label: insightDetail.categoryLabel, value: post.category.name });
  if (post.tags.length > 0) items.push({ label: insightDetail.tagsLabel, value: post.tags.map((tag) => tag.name).join(", ") });
  if (items.length === 0) return null;

  return (
    <dl className={styles.meta}>
      {items.map((item) => (
        <div key={item.label} className={styles.item}>
          <dt className={styles.label}>{item.label}</dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
