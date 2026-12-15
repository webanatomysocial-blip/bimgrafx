import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./SectionHeading.module.css";

type Tone = "light" | "dark";

export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: Tone }) {
  return <p className={joinClasses("type-eyebrow", styles.eyebrow, tone === "dark" && styles.onDark)}>{children}</p>;
}

export function Description({ children, tone = "light" }: { children: ReactNode; tone?: Tone }) {
  return <p className={joinClasses("type-lead", styles.description, tone === "dark" && styles.descriptionOnDark)}>{children}</p>;
}

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  /** Use 3 for a card-level heading inside a section that already has an h2. */
  level?: 2 | 3;
  description?: ReactNode;
  tone?: Tone;
  className?: string;
};

// Eyebrow, heading and optional description as one block. Reads as a single unit to assistive technology via the heading.
export function SectionHeading({ id, eyebrow, title, level = 2, description, tone = "light", className }: SectionHeadingProps) {
  const Heading = level === 2 ? "h2" : "h3";
  const headingClass = level === 2 ? "type-h2" : "type-h3";
  return (
    <header className={joinClasses(styles.heading, className)}>
      {eyebrow ? <Eyebrow tone={tone}>{eyebrow}</Eyebrow> : null}
      <Heading id={id} className={joinClasses(headingClass, tone === "dark" && styles.titleOnDark)}>
        {title}
      </Heading>
      {description ? <Description tone={tone}>{description}</Description> : null}
    </header>
  );
}
