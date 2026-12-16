import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { Reveal } from "@/components/animations/Reveal/Reveal";
import { aboutStory } from "@/content/website";
import styles from "./AboutStory.module.css";

// Label in the first grid column, statement and paragraph in the second, all on white with the page grid lines.
export function AboutStory() {
  return (
    <section className={styles.section} aria-label={aboutStory.label}>
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        <Reveal className={styles.reveal}>
          <SectionLabel className={styles.label}>{aboutStory.label}</SectionLabel>
          <div className={styles.copy}>
            <h2 className={styles.title}>{aboutStory.title}</h2>
            <p className={styles.body}>{aboutStory.body}</p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
