import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { eventsCopy, homeEvent } from "@/content/website";
import { followListFor } from "@/content/website/social-icons";
import { todayIso } from "@/lib/website/today";
import { getSiteSettings } from "@/lib/website/site-settings";
import { HomeEventsTabs, type HomeEventView } from "./HomeEventsTabs";
import styles from "./HomeEvents.module.css";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

// The event is past when its date is before today (UTC). The label and the tabs both use this.
function describeEvent(today: string): HomeEventView {
  const [year, month, day] = homeEvent.date.split("-").map(Number);
  return {
    day: String(day),
    monthYear: `${MONTHS[month - 1]} ${year}`,
    status: homeEvent.date < today ? "past" : "upcoming",
    title: homeEvent.title,
    category: homeEvent.category,
    description: homeEvent.description,
    location: homeEvent.location,
    flag: homeEvent.flag,
    image: homeEvent.image,
    imageWidth: homeEvent.imageWidth,
    imageHeight: homeEvent.imageHeight,
  };
}

// Homepage Events: one static event (not a CMS record) with tabs for All, Upcoming and Past events.
export async function HomeEvents() {
  const [today, settings] = await Promise.all([todayIso(), getSiteSettings()]);
  const instagram = followListFor(settings?.socialLinks ?? []).find((link) => /instagram/i.test(link.label))?.url ?? null;
  return (
    <Section className={styles.section} label={eventsCopy.eyebrow}>
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.copy}>
          <SectionLabel>{eventsCopy.eyebrow}</SectionLabel>
          <h2 className={styles.title}>{eventsCopy.title}</h2>
          <p className={styles.lead}>{eventsCopy.description}</p>
        </div>
        <HomeEventsTabs event={describeEvent(today)} instagramHref={instagram} instagramLabel={homeEvent.instagramLabel} />
      </Container>
    </Section>
  );
}
