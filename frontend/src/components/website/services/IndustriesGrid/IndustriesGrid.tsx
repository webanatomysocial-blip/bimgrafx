import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { industriesCopy } from "@/content/website";
import styles from "./IndustriesGrid.module.css";

// Heading and industry photos on a four-column grid. The heading takes the first two columns of the first row,
// so the first two industries sit beside it, as in the reference.
export function IndustriesGrid() {
  return (
    <Section className={styles.section} label={industriesCopy.title}>
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <ul className={styles.grid}>
          <li className={styles.heading}>
            <p className={styles.label}>{industriesCopy.label}</p>
            <h2 className={styles.title}>{industriesCopy.title}</h2>
          </li>
          {industriesCopy.items.map((industry) => (
            <li key={industry.title} className={styles.card}>
              <Image src={industry.image} alt="" fill sizes="(min-width: 1200px) 328px, (min-width: 768px) 50vw, 100vw" className={styles.image} />
              <p className={styles.name}>{industry.title}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
