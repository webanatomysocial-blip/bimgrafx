import { Hero } from "@/components/website/home/Hero/Hero";
import { HomepageIntro } from "@/components/website/home/HomepageIntro/HomepageIntro";

// Homepage: the intro overlay and the hero only. The other homepage sections are not built yet.
export default function HomePage() {
  return (
    <>
      <HomepageIntro />
      <Hero />
    </>
  );
}
