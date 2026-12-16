"use client";

import { Container } from "@/components/website/shared/Container/Container";
import { projectsList } from "@/content/website";
import styles from "./ProjectsError.module.css";

// Error state for the Projects listing and detail pages. The message is generic: the error detail is never shown to visitors.
export function ProjectsError({ reset }: { reset: () => void }) {
  return (
    <section className={styles.section} role="alert">
      <Container>
        <p className={styles.message}>{projectsList.unavailable}</p>
        <button type="button" onClick={reset} className={styles.retry}>
          {projectsList.retry}
        </button>
      </Container>
    </section>
  );
}
