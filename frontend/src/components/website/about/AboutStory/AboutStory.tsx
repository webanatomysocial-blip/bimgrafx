"use client";

import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { aboutStory } from "@/content/website";
import styles from "./AboutStory.module.css";

// Reference (measured on the live page): each word of the statement fades from 0 to 1 and rises 20px as it reaches 98% of
// the viewport (about 0.45s, power2 ease-out). The paragraph fades in on its own, without a transform, when it reaches
// 75% of the viewport (about 0.8s). The label and the statement wrapper do not animate. Reduced motion shows everything.
const WORD_RISE = 20;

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

      statement.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
        gsap.fromTo(
          word,
          { opacity: 0, y: WORD_RISE },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            scrollTrigger: { trigger: word, start: "top 98%", once: true },
          },
        );
      });

      gsap.fromTo(
        body,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: body, start: "top 75%", once: true },
        },
      );
    },
    { dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section className={styles.section} aria-label={aboutStory.label}>
      <Container variant="wide" className={styles.inner}>
        <div className={styles.layout}>
          <SectionLabel className={styles.label}>
            {aboutStory.label}
          </SectionLabel>
          <div className={styles.copy}>
            <h2 ref={statementRef} className={styles.title}>
              {words.map((word, index) => (
                <Fragment key={index}>
                  <span data-word className={styles.word}>
                    {word}
                  </span>
                  {index < words.length - 1 ? " " : null}
                </Fragment>
              ))}
            </h2>
            <p ref={bodyRef} className={styles.body}>
              {aboutStory.body}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
