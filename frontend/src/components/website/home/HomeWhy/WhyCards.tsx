"use client";

import { useId, useState } from "react";
import type { whyCards } from "@/content/website";
import styles from "./HomeWhy.module.css";

type WhyCard = (typeof whyCards)[number];

// The first card starts expanded. Hovering a mouse, clicking, tapping or focusing a card expands it, and the card stays
// expanded when the pointer leaves (the reference behaves the same). Touch uses the click, so a tap does not hover.
export function WhyCards({ items }: { items: readonly WhyCard[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const baseId = useId();

  return (
    <ul className={styles.cards}>
      {items.map((card) => {
        const active = card.id === activeId;
        const panelId = `${baseId}-${card.id}`;
        return (
          <li key={card.id} className={active ? styles.cardActive : styles.card}>
            <button
              type="button"
              className={styles.trigger}
              aria-expanded={active}
              aria-controls={panelId}
              onClick={() => setActiveId(card.id)}
              onFocus={() => setActiveId(card.id)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActiveId(card.id);
              }}
            >
              <span className={styles.head}>
                <span className={styles.category}>
                  {card.number} · {card.category}
                </span>
                <span className={styles.cardTitle}>{card.title}</span>
              </span>
              <span id={panelId} className={styles.body}>
                <span className={styles.text}>{card.description}</span>
              </span>
              <span className={styles.marker} aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
