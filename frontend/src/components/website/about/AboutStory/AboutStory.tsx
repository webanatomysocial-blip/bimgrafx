"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { Reveal } from "@/components/animations/Reveal/Reveal";
import { aboutStory } from "@/content/website";
import styles from "./AboutStory.module.css";

// Reference: the statement turns from grey to black one word at a time while the section scrolls past, and the paragraph
// then fades up 12px. Each word starts at 18% opacity. Reduced motion shows the statement and paragraph at once.
const WORD_START_OPACITY = 0.18;

// Label in the first grid column, statement and paragraph in the second, all on white with the page grid lines.
export function AboutStory() {
  const statementRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();
  const words = aboutStory.title.split(" ");

  useGSAP(
    () => {
      const statement = statementRef.current;
      const body = bodyRef.current;
      if (!statement || !body || reduced) return;

      // Scrubbed: each word takes one step of the timeline, so the words darken in order with the scroll position.
      const spans = statement.querySelectorAll<HTMLElement>("[data-word]");
      gsap
        .timeline({ scrollTrigger: { trigger: statement, start: "top 85%", end: "bottom 55%", scrub: true } })
        .fromTo(spans, { opacity: WORD_START_OPACITY }, { opacity: 1, duration: 1, ease: "none", stagger: 1 / spans.length });

      gsap.fromTo(
        body,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: body, start: "top 90%", once: true } },
      );
    },
    { dependencies: [reduced] },
  );

  return (
    <section className={styles.section} aria-label={aboutStory.label}>
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        <Reveal className={styles.reveal}>
          <SectionLabel className={styles.label}>{aboutStory.label}</SectionLabel>
          <div className={styles.copy}>
            <h2 ref={statementRef} className={styles.title}>
              {words.map((word, index) => (
                <span key={index} data-word>
                  {word}
                  {index < words.length - 1 ? " " : ""}
                </span>
              ))}
            </h2>
            <p ref={bodyRef} className={styles.body}>
              {aboutStory.body}
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
