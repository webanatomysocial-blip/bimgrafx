import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { ecosystem } from "@/content/website";
import styles from "./ServicesEcosystem.module.css";

// Four pillars side by side, touching, each with a photo that darkens toward the bottom where the text sits.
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
              <Image src={pillar.image} alt="" fill sizes="(min-width: 1200px) 340px, (min-width: 768px) 50vw, 100vw" className={styles.image} />
              <div className={styles.copy}>
                <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                <p className={styles.summary}>{pillar.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
