import Image from "next/image";
import { Button } from "@/components/website/shared/Button/Button";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { careersCopy } from "@/content/website";
import styles from "./HomeCareers.module.css";

// Homepage careers: a photograph with the green panel. No grid lines over the photograph. The Careers page is not built,
// so the CTA keeps its look but is not a link (Button renders it disabled for a planned route).
export function HomeCareers() {
  return (
    <Section className={styles.section} label={careersCopy.eyebrow}>
      <Image src="/assets/home/careers/careers.webp" alt="" fill sizes="(max-width: 1199px) 428px, 100vw" className={styles.photo} />
      <div className={styles.panel}>
        <SectionLabel className={styles.eyebrow}>{careersCopy.eyebrow}</SectionLabel>
        <h2 className={styles.title}>{careersCopy.title}</h2>
        <p className={styles.body}>{careersCopy.body}</p>
        <Button href="/careers" className={styles.cta}>
          {careersCopy.ctaLabel}
        </Button>
      </div>
    </Section>
  );
}
