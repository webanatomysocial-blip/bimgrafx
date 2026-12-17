import { joinClasses } from "@/lib/join-classes";
import styles from "./ArchitecturalGrid.module.css";

export type ArchitecturalGridVariant = "light" | "dark" | "brand" | "none";
/** page: lines at 25% steps of the page content (the office and intro grids). footer: lines on the footer cell edges (360, 706, 1050 at 1440px). */
export type ArchitecturalGridColumns = "page" | "footer";

type ArchitecturalGridProps = {
  /** light: dark lines on white. dark: light lines on black. brand: light lines on the brand blue. none: renders nothing. */
  variant?: ArchitecturalGridVariant;
  columns?: ArchitecturalGridColumns;
  className?: string;
};

// Decorative column lines. The caller must place it only on solid backgrounds and must never place it over a photo, video or image CTA.
// The parent must be position: relative. The lines do not take part in layout and ignore the pointer.
export function ArchitecturalGrid({ variant = "light", columns = "page", className }: ArchitecturalGridProps) {
  if (variant === "none") return null;
  return (
    <div
      aria-hidden="true"
      className={joinClasses(
        styles.grid,
        variant === "dark" ? styles.dark : variant === "brand" ? styles.brand : styles.light,
        columns === "footer" && styles.footerColumns,
        className,
      )}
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
