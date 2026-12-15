import Link from "next/link";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { Container } from "@/components/website/shared/Container/Container";
import { MobileMenu } from "@/components/website/layout/MobileMenu/MobileMenu";
import { siteNavigation } from "@/components/website/layout/navigation";
import styles from "./Header.module.css";

// Server component. The desktop nav renders in HTML. The mobile menu is a small client component.
export function Header() {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Bimgrafx, home">
          Bimgrafx
        </Link>

        <nav aria-label="Primary" className={styles.desktopNav}>
          <ul className={styles.navList}>
            {siteNavigation.map((item) => (
              <li key={item.href}>
                <AnimatedLink href={item.href} className={styles.navLink}>
                  {item.label}
                </AnimatedLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.mobileMenu}>
          <MobileMenu items={siteNavigation} />
        </div>
      </Container>
    </header>
  );
}
