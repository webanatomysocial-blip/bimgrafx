import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { offices } from "@/content/website/offices";
import { officeIcons } from "@/content/website/offices.icons";
import styles from "./OfficeLocations.module.css";

// Reusable white section above the footer. It is mounted once, in the website layout, not inside the footer.
export function OfficeLocations() {
  return (
    <section className={styles.section} aria-label="Offices">
      <ArchitecturalGrid variant="light" />
      <Container className={styles.inner}>
        <ul className={styles.list}>
          {offices.map((office) => (
            <li key={office.id} className={styles.item}>
              {officeIcons[office.id] ? (
                <Image src={officeIcons[office.id]} alt="" width={36} height={36} className={styles.icon} />
              ) : null}
              <h3 className={styles.region}>{office.region}</h3>
              <p className={styles.address}>{office.address}</p>
              <p className={styles.line}>
                <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`}>{office.phone}</a>
              </p>
              <p className={styles.line}>
                <a href={`mailto:${office.email}`}>{office.email}</a>
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
