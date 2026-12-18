import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { engageSection } from "@/content/website";
import { EngageGrid } from "./EngageGrid";
import styles from "./EngageSection.module.css";

// Dark band: heading and intro with the Get in Touch button, then four option cards in a 2 × 2 grid.
export function EngageSection() {
  return (
    <section className={styles.section} aria-labelledby="engage-title">
      <ArchitecturalGrid variant="dark" />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.header}>
          <div className={styles.copy}>
            <h2 id="engage-title" className={styles.title}>
              {engageSection.title}
            </h2>
            <p className={styles.intro}>{engageSection.intro}</p>
          </div>
          <Button href={engageSection.ctaHref} className={styles.cta}>
            {engageSection.ctaLabel}
          </Button>
        </div>
        <EngageGrid>
          {engageSection.options.map((option) => (
            <li key={option.title} className={styles.card} data-engage-card data-side={option.side}>
              <span className={styles.iconBox} data-engage-icon>
                <Image src={option.icon} alt="" width={24} height={24} unoptimized className={styles.icon} />
              </span>
              <div className={styles.cardCopy}>
                <h3 className={styles.cardTitle}>{option.title}</h3>
                <p className={styles.cardBody}>{option.body}</p>
              </div>
            </li>
          ))}
          {/* Centre photo of the reference grid (decorative): spans both card rows between the two columns. */}
          <li className={styles.photo} aria-hidden="true" data-engage-photo>
            <Image src="/assets/project-delivery/engage-photo.webp" alt="" fill sizes="370px" className={styles.photoImage} />
          </li>
        </EngageGrid>
      </Container>
    </section>
  );
}
