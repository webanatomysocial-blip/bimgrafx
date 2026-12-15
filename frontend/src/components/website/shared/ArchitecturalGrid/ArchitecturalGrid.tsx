import { joinClasses } from "@/lib/join-classes";
import styles from "./ArchitecturalGrid.module.css";

export type ArchitecturalGridVariant = "light" | "dark" | "none";

type ArchitecturalGridProps = {
  /** light: dark lines on white. dark: light lines on black. none: renders nothing. */
  variant?: ArchitecturalGridVariant;
  className?: string;
};

// Decorative column lines. The caller must place it only on solid backgrounds and must never place it over a photo, video or image CTA.
// The parent must be position: relative. The lines do not take part in layout and ignore the pointer.
export function ArchitecturalGrid({ variant = "light", className }: ArchitecturalGridProps) {
  if (variant === "none") return null;
  return (
    <div
      aria-hidden="true"
      className={joinClasses(styles.grid, variant === "dark" ? styles.dark : styles.light, className)}
    >
      <div className={styles.lanes}>
        <span className={styles.line} />
        <span className={styles.line} />
        <span className={styles.line} />
        <span className={styles.line} />
        <span className={styles.line} />
      </div>
    </div>
  );
}
