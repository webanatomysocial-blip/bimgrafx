import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { ecosystem } from "@/content/website";
import styles from "./ServicesEcosystem.module.css";

// Four pillars side by side, touching. On hover (or keyboard focus) the logo fades in over the photo and a white panel
// rises from the bottom carrying the card number; the photo and copy are covered until the pointer leaves.
export function ServicesEcosystem() {
  return (
    <Section className={styles.section} label="Our Ecosystem">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <p className={styles.label}>{ecosystem.label}</p>
        <h2 className={styles.title}>
          {ecosystem.title.map((line) => (
            <span key={line} className={styles.titleLine}>
              {line}
            </span>
          ))}
        </h2>
        <ul className={styles.pillars}>
          {ecosystem.pillars.map((pillar) => (
            <li key={pillar.title} className={styles.pillar}>
              <div className={styles.card} tabIndex={0} role="group" aria-label={pillar.title}>
                <Image src={pillar.image} alt="" fill sizes="(min-width: 1200px) 336px, (min-width: 768px) 50vw, 100vw" className={styles.image} />
                <span className={styles.iconBox} aria-hidden="true">
                  <Image src={pillar.icon} alt="" width={32} height={32} unoptimized className={styles.icon} />
                </span>
                <div className={styles.copy}>
                  <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                  <p className={styles.summary}>{pillar.summary}</p>
                </div>
                <div className={styles.logo} aria-hidden="true">
                  <Image src={pillar.logo.src} alt="" fill sizes="312px" className={styles.logoImage} />
                </div>
                <div className={styles.reveal} aria-hidden="true">
                  <span className={styles.number}>{pillar.number}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
