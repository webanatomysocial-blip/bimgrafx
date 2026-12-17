import Image from "next/image";
import type { HomeStatistic } from "@/content/website";
import styles from "./HomeAbout.module.css";

// The reference shows each figure at its final value from the first paint. Nothing counts up (checked per frame on the
// reference: the figure stays put while the tile scrolls into view).
export function HomeStatistics({ items }: { items: readonly HomeStatistic[] }) {
  return (
    <ul className={styles.stats}>
      {items.map((item) => (
        <li key={item.id} className={styles.tile}>
          <Image src={item.asset} alt="" fill sizes="(max-width: 1199px) 100vw, (max-width: 1919px) 340px, 460px" className={styles.tileImage} />
          {item.value === null ? null : (
            <span className={styles.value}>
              <span className={styles.number}>{item.value}</span>
              <span className={styles.plus}>{item.suffix.trim()}</span>
            </span>
          )}
          <p className={styles.tileLabel}>{item.label}</p>
        </li>
      ))}
    </ul>
  );
}
