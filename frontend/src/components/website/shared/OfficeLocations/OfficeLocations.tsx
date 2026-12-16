import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { offices } from "@/content/website/offices";
import { officeIcons } from "@/content/website/offices.icons";
import styles from "./OfficeLocations.module.css";

// Reusable white section above the footer. It is mounted once, in the website layout, not inside the footer.
// Layout on the reference (1440px): a label cell, then three office cells, all on the 340px page grid.
// compact: the Contact page's block (340px desktop frame, label 64px from the top) placed before its FAQ.
export function OfficeLocations({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? `${styles.section} ${styles.compact}` : styles.section} aria-label="Offices">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container className={styles.inner}>
        <ul className={styles.list}>
          <li className={styles.heading}>
            <p className={styles.label}>Offices</p>
          </li>
          {offices.map((office) => {
            // Until the client approves map links, "Get directions" opens a map search for the approved address.
            const directions =
              office.directionsUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.address)}`;
            return (
              <li key={office.id} className={styles.item}>
                <div className={styles.head}>
                  {officeIcons[office.id] ? (
                    <Image src={officeIcons[office.id]} alt="" width={36} height={36} className={styles.icon} />
                  ) : null}
                  <h3 className={styles.region}>{office.region}</h3>
                </div>
                <p className={styles.address}>{office.address}</p>
                <h4 className={styles.phone}>
                  <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`}>{office.phone}</a>
                </h4>
                <a className={styles.email} href={`mailto:${office.email}`}>
                  {office.email}
                </a>
                {/* Text and arrow roll together by one line (21px, measured on the reference). The copy is aria-hidden. */}
                <a className={styles.directions} href={directions} target="_blank" rel="noopener noreferrer">
                  <span className={styles.rollFace}>
                    Get directions
                    <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrow} />
                  </span>
                  <span className={styles.rollCopy} aria-hidden="true">
                    Get directions
                    <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrow} />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
