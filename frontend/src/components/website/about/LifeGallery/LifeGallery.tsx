import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { lifeAtBimgrafx } from "@/content/website";
import styles from "./LifeGallery.module.css";

// Continuous photo strip. The loop is pure CSS (time-based, as on the reference); reduced motion stops it.
export function LifeGallery() {
  return (
    <section className={styles.section} aria-labelledby="about-life-title">
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        <SectionLabel>{lifeAtBimgrafx.label}</SectionLabel>
        <h2 id="about-life-title" className={styles.title}>
          {lifeAtBimgrafx.lines.map((line) => (
            <span key={line} className={styles.line}>
              {line}
            </span>
          ))}
        </h2>
      </Container>
      <div className={styles.viewport}>
        <div className={styles.track}>
          <ul className={styles.copy}>
            {lifeAtBimgrafx.images.map((src) => (
              <li key={src} className={styles.item}>
                <Image src={src} alt="bimgrafX team" fill sizes="451px" className={styles.photo} />
              </li>
            ))}
          </ul>
          <ul className={styles.copy} aria-hidden="true">
            {lifeAtBimgrafx.images.map((src) => (
              <li key={src} className={styles.item}>
                <Image src={src} alt="" fill sizes="451px" className={styles.photo} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
