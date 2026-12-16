import type { Metadata } from "next";
import { UnderDevelopment } from "@/components/website/shared/UnderDevelopment/UnderDevelopment";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Shell only: no page design yet. Noindex is forced here, whatever the CMS says, until the page is approved.
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default function ContactPage() {
  return <UnderDevelopment name={pageSeo.name} />;
}
