import Image from "next/image";
import { Button } from "@/components/website/shared/Button/Button";
import { contactHero } from "@/content/website";
import styles from "./ContactHero.module.css";

// Full-height photo band. No overlay: the reference photo is shown as supplied. No architectural grid over the photo.
export function ContactHero() {
  return (
    <section className={styles.hero} aria-labelledby="contact-title">
      <Image src={contactHero.image} alt="" fill priority sizes="100vw" className={styles.image} />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id="contact-title" className={styles.title}>
            {contactHero.title}
          </h1>
          <p className={styles.intro}>{contactHero.intro}</p>
        </div>
        <Button href={contactHero.ctaHref} className={styles.cta}>
          {contactHero.ctaLabel}
        </Button>
      </div>
    </section>
  );
}
