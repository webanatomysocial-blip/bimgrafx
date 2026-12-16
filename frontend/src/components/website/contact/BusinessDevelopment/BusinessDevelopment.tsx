import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { businessDevelopment } from "@/content/website";
import styles from "./BusinessDevelopment.module.css";

// Three contact cards beside a label cell, on the page lanes (cards at 380, 720 and 1060px at 1440). Photos are cropped to 88 x 108.
export function BusinessDevelopment() {
  return (
    <section className={styles.section} aria-labelledby="business-development-heading">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <ul className={styles.grid}>
          <li className={styles.heading}>
            <h2 id="business-development-heading" className={styles.label}>
              {businessDevelopment.label}
            </h2>
          </li>
          {businessDevelopment.contacts.map((contact) => (
            <li key={contact.id} className={styles.card}>
              <div className={styles.photo}>
                <Image src={contact.photo} alt="" fill sizes="88px" className={styles.image} />
              </div>
              <div className={styles.text}>
                <p className={styles.name}>{contact.name}</p>
                <p className={styles.role}>{contact.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
