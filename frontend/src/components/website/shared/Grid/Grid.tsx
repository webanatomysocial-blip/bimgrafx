import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Grid.module.css";

type GridProps = {
  /** Columns from the desktop breakpoint up. Stacks to 1 column on mobile and 2 on tablet. */
  columns?: 2 | 3 | 4;
  className?: string;
  children: ReactNode;
};

// Responsive card grid. Column counts step at 768px (tablet) and 1200px (desktop).
export function Grid({ columns = 2, className, children }: GridProps) {
  const columnClass = { 2: styles.columns2, 3: styles.columns3, 4: styles.columns4 }[columns];
  return <div className={joinClasses(styles.grid, columnClass, className)}>{children}</div>;
}

/**
 * Label column and content column for the "label on the left, content on the right" sections.
 * Label takes 25% of the width minus 44px, with a 40px gap (measured at 1200, 1440 and 1920px).
 */
export function SplitGrid({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={joinClasses(styles.split, className)}>
      <div className={styles.splitLabel}>{label}</div>
      <div className={styles.splitContent}>{children}</div>
    </div>
  );
}
