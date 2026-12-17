import type { Metadata } from "next";
import { Suspense } from "react";
import { homeServiceNumbers, serviceOverviewItems, servicesCopy, servicesEndCtaLabel } from "@/content/website";
import { Hero } from "@/components/website/home/Hero/Hero";
import { HomeAbout } from "@/components/website/home/HomeAbout/HomeAbout";
import { HomeBlog } from "@/components/website/home/HomeBlog/HomeBlog";
import { HomeCareers } from "@/components/website/home/HomeCareers/HomeCareers";
import { HomeEvents } from "@/components/website/home/HomeEvents/HomeEvents";
import { HomeFaq } from "@/components/website/home/HomeFaq/HomeFaq";
import { HomeFeaturedProjects } from "@/components/website/home/HomeFeaturedProjects/HomeFeaturedProjects";
import { HomeProcess } from "@/components/website/home/HomeProcess/HomeProcess";
import { HomeTeam } from "@/components/website/home/HomeTeam/HomeTeam";
import { HomepageIntro } from "@/components/website/home/HomepageIntro/HomepageIntro";
import styles from "@/components/website/home/HomeServices/HomeServices.module.css";
import { ServiceShowcase } from "@/components/website/services/ServiceShowcase/ServiceShowcase";
import { getPageMetadata } from "@/lib/seo/metadata";
import { pageSeo } from "./seo";

// Homepage order follows the reference. The Offices block comes from the global layout, after the last section here.
// CMS-backed sections sit behind Suspense so the shell streams first.
const homeServices = serviceOverviewItems.filter((item) => homeServiceNumbers.includes(item.number as "01"));

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata(pageSeo.key);
}

export default function HomePage() {
  return (
    <>
      <HomepageIntro />
      <Hero />
      <Suspense fallback={null}>
        <HomeAbout />
      </Suspense>
      <Suspense fallback={null}>
        <HomeEvents />
      </Suspense>
      <Suspense fallback={null}>
        <HomeFeaturedProjects />
      </Suspense>
      <div className={styles.services}>
        <ServiceShowcase
          items={homeServices}
          cta={servicesCopy.ctaLabel ? { label: servicesCopy.ctaLabel, href: servicesCopy.ctaHref ?? null } : undefined}
          endCta={{ label: servicesEndCtaLabel, href: servicesCopy.ctaHref ?? null }}
        />
      </div>
      <HomeProcess />
      <HomeTeam />
      <HomeFaq />
      <HomeCareers />
      <Suspense fallback={null}>
        <HomeBlog />
      </Suspense>
    </>
  );
}
