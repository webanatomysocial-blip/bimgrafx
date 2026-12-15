import Image from "next/image";
import { Button } from "@/components/website/shared/Button/Button";
import { heroClients, heroCopy } from "@/content/website/home-hero";
import styles from "./Hero.module.css";

// Server component. The wordmark carries data-intro-target: the intro measures it, so the hero layout must stay the single source of its position.
export function Hero() {
  return (
    <section className={styles.hero} aria-label="Introduction">
      <Image
        src="/assets/home/hero/hero-aerial.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className={styles.photo}
      />

      <div className={styles.content}>
        <Image
          data-intro-target
          src="/assets/brand/bimgrafx-wordmark-white.png"
          alt="Bimgrafx"
          width={2172}
          height={724}
          priority
          className={styles.wordmark}
        />
        <p className={styles.description}>{heroCopy.description}</p>
      </div>

      <ul className={styles.clients} aria-label="Clients">
        {heroClients.map((client) => (
          <li key={client.name}>
            <Image src={client.src} alt={client.name} width={client.width} height={client.height} className={styles.client} />
          </li>
        ))}
      </ul>

      <div className={styles.cta}>
        <Button href={heroCopy.ctaHref}>{heroCopy.ctaLabel}</Button>
      </div>
    </section>
  );
}
