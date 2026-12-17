"use client";

import { useId, useState } from "react";
import type { Faq } from "@/content/website";
import styles from "./HomeFaq.module.css";

// One item open at a time. The first item starts open, as in the reference. Each question is a button with aria-expanded.
export function FaqList({ items }: { items: readonly Faq[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const baseId = useId();

  return (
    <ul className={styles.list}>
      {items.map((faq, index) => {
        const expanded = open === faq.id;
        const panelId = `${baseId}-${faq.id}`;
        return (
          <li key={faq.id} className={expanded ? styles.itemOpen : styles.item}>
            <h3 className={styles.question}>
              <button
                type="button"
                className={styles.trigger}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : faq.id)}
              >
                <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.label}>{faq.question}</span>
                <span className={styles.icon} aria-hidden="true">
                  <svg viewBox="0 0 20 20" width="20" height="20">
                    <path d="M10 2v16M2 10h16" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  </svg>
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" hidden={!expanded} className={styles.answer}>
              <p>{faq.answer}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
