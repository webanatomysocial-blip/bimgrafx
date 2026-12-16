"use client";

import { useId, useState } from "react";
import { Container } from "@/components/website/shared/Container/Container";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { visionMission } from "@/content/website";
import styles from "./AboutVisionMission.module.css";

// Two-column block: the heading on the left, a two-item accordion on the right. One item is open at a time; Vision starts open.
export function AboutVisionMission() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className={styles.section} aria-label={visionMission.label}>
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.copy}>
          <SectionLabel>{visionMission.label}</SectionLabel>
          <h2 className={styles.title}>{visionMission.title}</h2>
        </div>
        <ul className={styles.list}>
          {visionMission.items.map((item, index) => {
            const expanded = openIndex === index;
            const panelId = `${baseId}-panel-${index}`;
            return (
              <li key={item.title} className={styles.item}>
                <button
                  type="button"
                  className={styles.trigger}
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(expanded ? null : index)}
                >
                  <span className={styles.number}>{item.number}</span>
                  <span className={styles.name}>{item.title}</span>
                  <span className={styles.icon} data-open={expanded} aria-hidden="true" />
                </button>
                <div id={panelId} className={styles.panel} hidden={!expanded}>
                  <p className={styles.body}>{item.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
