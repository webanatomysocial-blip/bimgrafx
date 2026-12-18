import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { whyCards, whyCopy } from "@/content/website";
import { WhyCards } from "./WhyCards";
import styles from "./HomeWhy.module.css";

// Dark band between What We Do and How We Work, continuous with the Services band above it.
export function HomeWhy() {
  return (
    <Section tone="dark" className={styles.section} label={whyCopy.title}>
      <Container className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <SectionLabel tone="dark">{whyCopy.eyebrow}</SectionLabel>
            <h2 className={styles.title}>{whyCopy.title}</h2>
          </div>
          <p className={styles.lead}>{whyCopy.description}</p>
        </div>
        <WhyCards items={whyCards} />
      </Container>
    </Section>
  );
}
