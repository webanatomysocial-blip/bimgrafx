import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { processCopy, processSteps } from "@/content/website";
import styles from "./HomeProcess.module.css";

// Homepage process: four steps in staggered columns on the solid brand blue. Each step has its own isometric icon
// (SVG from the reference). The lines are subtle light lines, as on other solid backgrounds.
const ICONS: Record<string, string> = {
  discover: "/assets/home/process/icon-01-discover.svg",
  define: "/assets/home/process/icon-02-define.svg",
  develop: "/assets/home/process/icon-03-develop.svg",
  deliver: "/assets/home/process/icon-04-deliver.svg",
};

export function HomeProcess() {
  return (
    <Section tone="brand" className={styles.section} label={processCopy.eyebrow}>
      <ArchitecturalGrid variant="brand" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <SectionLabel tone="dark">{processCopy.eyebrow}</SectionLabel>
          <h2 className={styles.title}>{processCopy.title}</h2>
          <p className={styles.lead}>{processCopy.description}</p>
          {processCopy.ctaHref ? (
            <Button href={processCopy.ctaHref} tone="footer" className={styles.cta}>
              {processCopy.ctaLabel}
            </Button>
          ) : null}
        </div>
        <ol className={styles.steps}>
          {processSteps.map((step) => (
            <li key={step.id} className={styles.step}>
              <p className={styles.number}>{step.number}</p>
              <Image src={ICONS[step.id]} alt="" width={256} height={144} unoptimized className={styles.icon} />
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.summary}>{step.summary}</p>
              <p className={styles.subLabel}>{step.subLabel}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
