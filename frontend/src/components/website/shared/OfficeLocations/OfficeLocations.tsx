import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { offices } from "@/content/website/offices";
import { officeIcons } from "@/content/website/offices.icons";
import styles from "./OfficeLocations.module.css";

// Reusable white section above the footer. It is mounted once, in the website layout, not inside the footer.
// Layout on the reference (1440px): a label cell, then three office cells, all on the 340px page grid.
export function OfficeLocations() {
  return (
    <section className={styles.section} aria-label="Offices">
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
                <a className={styles.directions} href={directions} target="_blank" rel="noopener noreferrer">
                  Get directions
                  <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrow} />
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
