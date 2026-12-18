"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { ecosystem } from "@/content/website";
import styles from "./ServicesEcosystem.module.css";

// Reference (measured per frame): the four cards fade in together from 0 to 1 with a 12px rise after about 0.1s, over about 0.45s, once,
// when the row reaches the viewport. The heading is not animated. Reduced motion shows the cards at once.
const RISE_PX = 12;
const DURATION = 0.45;
const DELAY = 0.1;

// Four pillars side by side, touching. On hover (or keyboard focus) the logo fades in over the photo and a white panel
// rises from the bottom carrying the card number; the photo and copy are covered until the pointer leaves.
export function ServicesEcosystem() {
  const pillarsRef = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const list = pillarsRef.current;
      if (!list || reducedMotion) return;
      gsap.fromTo(
        list,
        { opacity: 0, y: RISE_PX },
        {
          opacity: 1,
          y: 0,
          duration: DURATION,
          delay: DELAY,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: list, start: "top 90%", once: true },
        },
      );
    },
    { scope: pillarsRef, dependencies: [reducedMotion], revertOnUpdate: true },
  );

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
        <ul ref={pillarsRef} className={styles.pillars}>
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
