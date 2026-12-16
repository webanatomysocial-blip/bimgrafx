import { joinClasses } from "@/lib/join-classes";
import type { ReactNode } from "react";
import styles from "./SectionLabel.module.css";

// Small labelled eyebrow with the square bullet used above section headings on the reference.
export function SectionLabel({ children, tone = "light", className }: { children: ReactNode; tone?: "light" | "dark"; className?: string }) {
  return <p className={joinClasses(styles.label, tone === "dark" && styles.dark, className)}>{children}</p>;
}
