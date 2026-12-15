import type { Metadata } from "next";
import { Hero } from "@/components/website/home/Hero/Hero";
import { HomepageIntro } from "@/components/website/home/HomepageIntro/HomepageIntro";
import { getPageMetadata } from "@/lib/seo/metadata";

// Homepage: the intro overlay and the hero only. The other homepage sections are not built yet.
export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata("home");
}

export default function HomePage() {
  return (
    <>
      <HomepageIntro />
      <Hero />
    </>
  );
}
