import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { teamSection } from "@/content/website";
import { isUnbuiltRoute } from "@/lib/website/routes";
import { FadeInBlock } from "./FadeInBlock";
import { LeaderGrid } from "./LeaderGrid";
import { TeamCardGrid } from "./TeamCardGrid";
import styles from "./AboutTeam.module.css";

// Leadership photos, then the technical and operational groups. Each group is a grid of photo cards.
export function AboutTeam() {
  const joinUnbuilt = isUnbuiltRoute(teamSection.ctaHref);
  return (
    <section className={styles.section} aria-labelledby="about-team-title">
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.intro}>
          {/* Reference: the label, heading and paragraph fade together; the join link is not part of the fade. */}
          <FadeInBlock>
            <SectionLabel>{teamSection.label}</SectionLabel>
            <h2 id="about-team-title" className={styles.title}>
              {teamSection.title}
            </h2>
            <p className={styles.lead}>{teamSection.intro}</p>
          </FadeInBlock>
          <span className={styles.cta}>
            <AnimatedLink href={teamSection.ctaHref} disabled={joinUnbuilt}>
              {teamSection.ctaLabel}
            </AnimatedLink>
            <span aria-hidden="true" className={styles.arrow}>→</span>
          </span>
        </div>

        {/* Reference: group labels stay at full opacity. The portraits and captions run their own reveal in LeaderGrid. */}
        <div className={styles.leaders}>
          <SectionLabel className={styles.groupLabel}>Our Leaders</SectionLabel>
          <LeaderGrid people={teamSection.leaders} />
        </div>

        {/* Cards reveal one by one in TeamCardGrid. */}
        {teamSection.groups.map((group, index) => (
          <div key={group.label} className={index === 0 ? styles.group : styles.groupNext}>
            <SectionLabel className={styles.groupLabel}>{group.label}</SectionLabel>
            <TeamCardGrid people={group.people} />
          </div>
        ))}
      </Container>
    </section>
  );
}
