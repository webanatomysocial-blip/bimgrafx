import styles from "./SkipLink.module.css";

// First focusable element on the page. Keyboard users jump past the header to the main content.
export function SkipLink() {
  return (
    <a href="#main" className={styles.skipLink}>
      Skip to content
    </a>
  );
}
