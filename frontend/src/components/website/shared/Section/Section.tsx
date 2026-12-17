import type { ElementType, ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Section.module.css";

type SectionProps = {
  as?: ElementType;
  id?: string;
  /** "light" uses the page surface. "dark" uses the near-black band with light text. "brand" uses the solid brand blue. */
  tone?: "light" | "dark" | "brand";
  /** Accessible name for the region, when the section has no visible heading. */
  label?: string;
  className?: string;
  children: ReactNode;
};

export function Section({ as: Tag = "section", id, tone = "light", label, className, children }: SectionProps) {
  return (
    <Tag id={id} aria-label={label} data-tone={tone} className={joinClasses(styles.section, className)}>
      {children}
    </Tag>
  );
}
