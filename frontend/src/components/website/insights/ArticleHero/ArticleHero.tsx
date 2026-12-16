import Image from "next/image";
import type { BlogDetail } from "@/lib/api/types";
import styles from "./ArticleHero.module.css";

// Full-height band with the article cover, and the title and excerpt in the 25% to 75% column (x 380 to 1060 at 1440px).
// Without a cover, the band is plain black: no placeholder photo is invented.
export function ArticleHero({ post }: { post: BlogDetail }) {
  const cover = post.featuredImage?.url ?? null;
  return (
    <section className={styles.hero} data-has-cover={cover ? "true" : "false"} aria-labelledby="article-title">
      {cover ? (
        <Image src={cover} alt="" fill priority sizes="100vw" className={styles.image} />
      ) : null}
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id="article-title" className={styles.title}>
            {post.title}
          </h1>
          {post.excerpt ? <p className={styles.intro}>{post.excerpt}</p> : null}
        </div>
      </div>
    </section>
  );
}
