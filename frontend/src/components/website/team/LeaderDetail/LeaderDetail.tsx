import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { teamProfileTitle, type LeaderProfile } from "@/content/website";
import styles from "./LeaderDetail.module.css";

// Biography page for one leader. The photograph is the reference team image (public/assets/about/team/team-hero.jpg).
// The portrait keeps the reference size (340 x 425) and sits in the first grid column; the copy starts in the second.
export function LeaderDetail({ profile }: { profile: LeaderProfile }) {
  return (
    <>
      <section className={styles.hero} aria-labelledby="team-profile-title">
        <Image src="/assets/about/team/team-hero.jpg" alt="" fill priority sizes="100vw" className={styles.heroImage} />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={styles.heroInner}>
          <h1 id="team-profile-title" className={styles.heroTitle}>
            {teamProfileTitle}
          </h1>
        </div>
      </section>
      <Section tone="light" className={styles.profile} label={profile.fullName}>
        <ArchitecturalGrid variant="light" />
        <Container variant="wide" className={styles.inner}>
          <figure className={styles.portrait}>
            <Image src={profile.image} alt={profile.fullName} width={340} height={425} sizes="340px" className={styles.photo} />
          </figure>
          <div className={styles.copy}>
            <h2 className={styles.name}>{profile.fullName}</h2>
            <p className={styles.role}>{profile.roleLine}</p>
            <div className={styles.bio}>
              {profile.bio.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
