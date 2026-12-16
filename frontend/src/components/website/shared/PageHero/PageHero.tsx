import Image from "next/image";
import { Button } from "@/components/website/shared/Button/Button";
import styles from "./PageHero.module.css";

type PageHeroProps = {
  /** id of the h1, so the section can be labelled by it. */
  titleId: string;
  title: string;
  intro: string;
  ctaLabel: string;
  ctaHref: string;
  /** Local path under public/. Shown as supplied: no overlay, no architectural grid over the photo. */
  image: string;
};

// Full-height photo band with the title, intro and CTA on the bottom edge (desktop) or from the top (below 1200px).
export function PageHero({ titleId, title, intro, ctaLabel, ctaHref, image }: PageHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby={titleId}>
      <Image src={image} alt="" fill priority sizes="100vw" className={styles.image} />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id={titleId} className={styles.title}>
            {title}
          </h1>
          <p className={styles.intro}>{intro}</p>
        </div>
        <Button href={ctaHref} className={styles.cta}>
          {ctaLabel}
        </Button>
      </div>
    </section>
  );
}
