import type { ElementType, ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Container.module.css";

type ContainerProps = {
  as?: ElementType;
  /** "standard" caps width at the container max. "wide" spans the full viewport, with the same page padding. */
  variant?: "standard" | "wide";
  className?: string;
  children: ReactNode;
};

export function Container({ as: Tag = "div", variant = "standard", className, children }: ContainerProps) {
  return (
    <Tag className={joinClasses(styles.container, variant === "wide" && styles.wide, className)}>{children}</Tag>
  );
}
