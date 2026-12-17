import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { faqCopy, faqIntro, faqs } from "@/content/website";
import { FaqList } from "./FaqList";
import styles from "./HomeFaq.module.css";

// "Ask a question" links to /contact. The reference target is not recorded, and the contact page is where questions go.
export function HomeFaq() {
  return (
    <Section className={styles.section} label={faqCopy.eyebrow}>
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.copy}>
          <SectionLabel>{faqCopy.eyebrow}</SectionLabel>
          <h2 className={styles.title}>{faqCopy.title}</h2>
          <p className={styles.lead}>{faqIntro}</p>
          <Button href="/contact" className={styles.cta}>
            {faqCopy.ctaLabel}
          </Button>
        </div>
        <FaqList items={faqs} />
      </Container>
    </Section>
  );
}
