import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { Button } from "@/components/website/shared/Button/Button";
import { aboutCopy, homeStatistics } from "@/content/website";
import { currentYear } from "@/lib/website/current-year";
import { HomeStatistics } from "./HomeStatistics";
import styles from "./HomeAbout.module.css";

// Homepage About: the title and lead on the reference grid, four photographic counter tiles, and the About link.
export async function HomeAbout() {
  const year = await currentYear();
  return (
    <Section className={styles.section} label={aboutCopy.eyebrow}>
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <SectionLabel>{aboutCopy.eyebrow}</SectionLabel>
          <h2 className={styles.title}>{aboutCopy.title}</h2>
          <p className={styles.lead}>{aboutCopy.description}</p>
        </div>
        <HomeStatistics items={homeStatistics} />
        <div className={styles.footer}>
          <Button href={aboutCopy.ctaHref} variant="link" className={styles.cta}>
            {aboutCopy.ctaLabel}
          </Button>
          <p className={styles.year}>©{year}</p>
        </div>
      </Container>
    </Section>
  );
}
