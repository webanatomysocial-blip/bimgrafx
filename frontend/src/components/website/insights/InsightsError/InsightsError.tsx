"use client";

import { Container } from "@/components/website/shared/Container/Container";
import { insightsList } from "@/content/website";
import styles from "./InsightsError.module.css";

// Error state for the Insights listing. The message is generic: the error detail is never shown to visitors.
export function InsightsError({ reset }: { reset: () => void }) {
  return (
    <section className={styles.section} role="alert">
      <Container>
        <p className={styles.message}>{insightsList.unavailable}</p>
        <button type="button" onClick={reset} className={styles.retry}>
          {insightsList.retry}
        </button>
      </Container>
    </section>
  );
}
