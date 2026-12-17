"use client";

import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { whatWeDo, type ServiceOverviewItem } from "@/content/website";
import styles from "./ServiceShowcase.module.css";

// Each service is a 900px block. Its photo is a 900px frame in a sticky stage: the frame slides up over the previous one at
// scroll speed, pins at the top of the viewport and is covered by the next frame. Nothing fades or scales (as on the reference).
// Services without a page show "Read More" as text: their pages are not built or approved yet.
// The homepage passes a "View all services" link; the inner Services page has none, so it renders without one.
export function ServiceShowcase({
  items,
  cta,
  endCta,
}: {
  items: readonly ServiceOverviewItem[];
  cta?: { label: string; href: string | null };
  endCta?: { label: string; href: string | null };
}) {
  return (
    <Section tone="dark" className={styles.section} label={whatWeDo.title}>
      <ArchitecturalGrid variant="dark" columns="frame" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <p className={styles.label}>{whatWeDo.label}</p>
          <h2 className={styles.title}>{whatWeDo.title}</h2>
          <div className={styles.headingRow}>
            <p className={styles.intro}>{whatWeDo.intro}</p>
            <div className={styles.headingAside}>
              {cta ? (
                <Button href={cta.href} variant="link" tone="inverse">
                  {cta.label}
                </Button>
              ) : null}
              <p className={styles.aside}>{whatWeDo.aside}</p>
            </div>
          </div>
        </div>
        <div className={styles.showcase}>
          <ol className={styles.list}>
            {items.map((item) => (
              <li key={item.number} className={styles.item}>
                <figure className={styles.inlineFigure}>
                  <Image src={item.image} alt="" fill sizes="100vw" className={styles.image} />
                </figure>
                <div className={styles.copy}>
                  <p className={styles.number}>{item.number}</p>
                  <h3 className={styles.itemTitle}>{item.title}</h3>
                  <p className={styles.summary}>{item.summary}</p>
                  <ul className={styles.capabilities}>
                    {item.capabilities.map((capability) => (
                      <li key={capability}>{capability}</li>
                    ))}
                  </ul>
                  <p className={styles.readMore}>{whatWeDo.readMore}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.stage} aria-hidden="true">
            {items.map((item) => (
              // next/image "fill" needs a positioned parent: each frame is sticky and positioned.
              <div key={item.number} className={styles.stageFrame}>
                {/* Below the fold on every width (the stage starts after the list), so all photos stay lazy. */}
                {/* next/image fill needs a relative parent; the sticky frame itself cannot be one. */}
                <div className={styles.stageMedia}>
                  <Image src={item.image} alt="" fill sizes="(min-width: 1200px) 679px, 100vw" loading="lazy" className={styles.stageImage} />
                </div>
              </div>
            ))}
          </div>
          {endCta ? (
            <div className={styles.endAction}>
              <Button href={endCta.href}>{endCta.label}</Button>
            </div>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}
