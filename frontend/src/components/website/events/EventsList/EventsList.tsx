import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import type { EventItem } from "@/content/website";
import styles from "./EventsList.module.css";

type EventsListProps = { events: readonly EventItem[] };

// Event cards on the reference grid: one card per half of the content width (680px at 1440px). The card image keeps its 16:9 proportion.
export function EventsList({ events }: EventsListProps) {
  if (events.length === 0) return null;
  return (
    <Section className={styles.section} label="Events">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <ul className={styles.grid}>
          {[...events]
            .sort((a, b) => a.order - b.order)
            .map((event) => (
              <li key={event.id} className={styles.card}>
                <div className={styles.media}>
                  <Image
                    src={event.image}
                    alt=""
                    width={event.imageWidth}
                    height={event.imageHeight}
                    sizes="(max-width: 1199px) 100vw, 50vw"
                    className={styles.image}
                  />
                </div>
                <div className={styles.meta}>
                  <h2 className={styles.title}>{event.title}</h2>
                  {/* Plain text until an event detail page is approved, so no link leads to a missing page. */}
                  <span className={styles.more}>Read More »</span>
                </div>
              </li>
            ))}
        </ul>
      </Container>
    </Section>
  );
}
