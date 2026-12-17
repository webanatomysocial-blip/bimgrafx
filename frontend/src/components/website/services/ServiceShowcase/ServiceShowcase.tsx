"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { whatWeDo, type ServiceOverviewItem } from "@/content/website";
import { joinClasses } from "@/lib/join-classes";
import styles from "./ServiceShowcase.module.css";

// Each service fills a 900px block. The photo on the right stays pinned while the blocks scroll, and changes to the
// service whose block crosses the middle of the viewport. There is no animation between photos, as in the reference.
// Services without a page show "Read More" as text: their pages are not built or approved yet.
// The homepage passes a "View all services" link; the inner Services page has none, so it renders without one.
export function ServiceShowcase({ items, cta }: { items: readonly ServiceOverviewItem[]; cta?: { label: string; href: string | null } }) {
  const [active, setActive] = useState(0);
  const blocks = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const nodes = blocks.current.filter((node): node is HTMLLIElement => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <Section tone="dark" className={styles.section} label={whatWeDo.title}>
      <ArchitecturalGrid variant="dark" className={styles.gridLines} />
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
            {items.map((item, index) => (
              <li
                key={item.number}
                ref={(node) => {
                  blocks.current[index] = node;
                }}
                data-index={index}
                className={styles.item}
              >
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
            {items.map((item, index) => (
              // next/image "fill" needs an absolutely positioned parent, so each photo sits in a frame inside the sticky stage.
              <div key={item.number} className={styles.stageFrame}>
                {/* Below the fold on every width (the stage starts after the list), so all photos stay lazy. */}
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 1200px) 679px, 100vw"
                  loading="lazy"
                  className={joinClasses(styles.stageImage, index === active && styles.stageImageActive)}
                />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
