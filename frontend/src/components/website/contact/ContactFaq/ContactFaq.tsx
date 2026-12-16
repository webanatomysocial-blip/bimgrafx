"use client";

import { useState } from "react";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { contactFaq, faqs } from "@/content/website";
import { joinClasses } from "@/lib/join-classes";
import styles from "./ContactFaq.module.css";

// One answer open at a time. The first is open on load, as on the reference. Answers stay in the DOM when closed.
export function ContactFaq() {
  const items = [...faqs].sort((a, b) => a.order - b.order);
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <Section className={styles.section} label="Frequently asked questions">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.split}>
          <div className={styles.side}>
            <p className={styles.label}>{contactFaq.label}</p>
            <h2 className={styles.title}>{contactFaq.title}</h2>
            <p className={styles.intro}>{contactFaq.intro}</p>
          </div>

          <ul className={styles.list}>
            {items.map((item) => {
              const open = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <li key={item.id} className={joinClasses(styles.item, open && styles.open)}>
                  <h3 className={styles.heading}>
                    <button
                      type="button"
                      className={styles.trigger}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenId(open ? null : item.id)}
                    >
                      <span className={styles.number}>{String(item.order).padStart(2, "0")}</span>
                      <span className={styles.question}>{item.question}</span>
                      <span className={styles.icon} aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={panelId} className={styles.panel} hidden={!open}>
                    <p className={styles.answer}>{item.answer}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
