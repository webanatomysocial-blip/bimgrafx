import Image from "next/image";
import Link from "next/link";
import type { BlogSummary } from "@/lib/api/types";
import { joinClasses } from "@/lib/join-classes";
import { formatPublicDate } from "@/lib/website/format-date";
import styles from "./InsightCard.module.css";

type InsightCardProps = {
  post: BlogSummary;
  /** overlay: the listing card, with the date and title on the photo. plain: the related card, with text under the photo. */
  variant: "overlay" | "plain";
};

// One published article. The whole card is the link to /insights/[slug]. A missing cover shows a plain placeholder.
export function InsightCard({ post, variant }: InsightCardProps) {
  const date = formatPublicDate(post.publishedAt);
  const coverUrl = post.featuredImage?.url ?? null;
  return (
    <article className={joinClasses(styles.card, styles[variant])}>
      <Link href={`/insights/${post.slug}`} className={styles.link}>
        <div className={styles.media}>
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt=""
              fill
              sizes={variant === "overlay" ? "(max-width: 1199px) 100vw, 33vw" : "(max-width: 1199px) 100vw, 25vw"}
              className={styles.image}
            />
          ) : null}
        </div>
        <div className={styles.text}>
          {date ? <time dateTime={post.publishedAt ?? undefined} className={styles.date}>{date}</time> : null}
          <h3 className={styles.title}>{post.title}</h3>
        </div>
      </Link>
    </article>
  );
}
