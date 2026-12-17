import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { teamCopy, teamIntro, teamSection } from "@/content/website";
import styles from "./HomeTeam.module.css";

// Homepage team: the four leaders in one row, from the About content. The full team stays on the About page.
export function HomeTeam() {
  return (
    <Section className={styles.section} label={teamCopy.eyebrow}>
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <SectionLabel>{teamCopy.eyebrow}</SectionLabel>
          <h2 className={styles.title}>{teamCopy.title}</h2>
          <p className={styles.lead}>{teamIntro}</p>
          <Button href={teamCopy.ctaHref} className={styles.cta}>
            {teamCopy.ctaLabel}
          </Button>
        </div>
        <ul className={styles.grid}>
          {teamSection.leaders.map((leader) => (
            <li key={leader.name} className={styles.card}>
              <div className={styles.photo}>
                <Image src={leader.image} alt={leader.name} fill sizes="(max-width: 767px) 80vw, (max-width: 1199px) 50vw, 324px" className={styles.image} />
              </div>
              <p className={styles.name}>{leader.name}</p>
              <p className={styles.role}>{leader.role}</p>
              <p className={styles.location}>{leader.location}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
