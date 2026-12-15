import { getSiteOrigin } from "@/lib/seo/config";
import { organizationSchema, serializeJsonLd, websiteSchema } from "@/lib/seo/structured-data";
import { getSiteSettings } from "@/lib/website/site-settings";

// Organization and WebSite data shared by every public page. Rendered only when the CMS settings are readable.
export async function SiteStructuredData() {
  const origin = getSiteOrigin();
  const settings = await getSiteSettings();
  if (!origin || !settings) return null;

  const site = {
    name: settings.siteName,
    url: origin.origin,
    description: settings.siteDescription,
  };
  const graph = [
    organizationSchema({
      ...site,
      email: settings.contactEmail,
      telephone: settings.contactPhone,
      officeAddress: settings.officeAddress,
      sameAs: settings.socialLinks.map((link) => link.url),
    }),
    websiteSchema(site),
  ];

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }} />;
}
