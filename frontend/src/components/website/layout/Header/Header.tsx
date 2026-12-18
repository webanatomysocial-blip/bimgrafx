import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/website/shared/Container/Container";
import { SiteMenu } from "@/components/website/layout/SiteMenu/SiteMenu";
import { menuColumns, menuList } from "@/content/website/navigation";
import { headerCopy } from "@/content/website/section-copy";
import { getSiteSettings } from "@/lib/website/site-settings";
import styles from "./Header.module.css";

// Fixed over the page, as in the reference: it covers the first section and stays visible while scrolling.
// The logo is the original coloured BimgrafX mark from the reference (124 x 29 on desktop, see docs/PUBLIC-ASSETS.md).
export async function Header() {
  const settings = await getSiteSettings();
  return (
    <header className={styles.header} data-site-header>
      <Container className={styles.inner}>
        <Link href="/" className={styles.logo}>
          <Image
            src="/assets/brand/bimgrafx-logo-header.png"
            alt="Bimgrafx, home"
            width={260}
            height={61}
            priority
            className={styles.logoImage}
          />
        </Link>

        <p className={styles.badge}>{headerCopy.badge}</p>

        <SiteMenu
          columns={menuColumns}
          mobileItems={menuList}
          contact={{ email: settings?.contactEmail ?? null, phone: settings?.contactPhone ?? null }}
          socialLinks={settings?.socialLinks ?? []}
        />
      </Container>
    </header>
  );
}
