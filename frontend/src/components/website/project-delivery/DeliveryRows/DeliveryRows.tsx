import type { CSSProperties } from "react";
import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Reveal } from "@/components/animations/Reveal/Reveal";
import { deliveryRows, type DeliveryRowContent } from "@/content/website";
import { joinClasses } from "@/lib/join-classes";
import styles from "./DeliveryRows.module.css";

// Six alternating rows: a 680px photo and a 680px text cell. The photo side flips on each row.
export function DeliveryRows() {
  return (
    <section className={styles.section} aria-label="Delivery services">
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        {deliveryRows.map((row) => (
          <DeliveryRow key={row.title} row={row} />
        ))}
      </Container>
    </section>
  );
}

function DeliveryRow({ row }: { row: DeliveryRowContent }) {
  const imageRight = row.side === "image-right";
  const style = {
    "--media-height": `${row.imageHeight}px`,
    "--media-ratio": `680 / ${row.imageHeight}`,
  } as CSSProperties;

  return (
    <article className={joinClasses(styles.row, imageRight && styles.imageRight)} style={style}>
      <div className={styles.media}>
        <Image src={row.image} alt="" fill sizes="(min-width: 1200px) 680px, 100vw" className={styles.image} />
      </div>
      {/* Reference (measured): the text group starts 40 px lower, waits about 0.22 s, then rises over 0.95 s (cubic ease-out). */}
      <Reveal className={styles.copy} distance={40} delay={0.225} duration={0.95}>
        <h3 className={styles.title}>{row.title}</h3>
        <p className={styles.body}>{row.body}</p>
        {row.list ? (
          <ul className={styles.list}>
            {row.list.map((item) => (
              <li key={item} className={styles.listItem}>
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {row.tags ? (
          <ul className={styles.tags}>
            {row.tags.map((tag) => (
              <li key={tag} className={styles.tag}>
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </Reveal>
    </article>
  );
}
