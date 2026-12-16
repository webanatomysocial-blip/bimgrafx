import styles from "./UnderDevelopment.module.css";

// Placeholder for a route whose design is not approved. It is not a finished page.
export function UnderDevelopment({ name }: { name: string }) {
  return (
    <section className={styles.section} aria-labelledby="under-development-title">
      <p className={styles.status}>Under development</p>
      <h1 id="under-development-title" className={styles.title}>
        {name}
      </h1>
    </section>
  );
}
