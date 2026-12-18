import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeaderDetail } from "@/components/website/team/LeaderDetail/LeaderDetail";
import { getLeaderProfile, leaderProfiles } from "@/content/website";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";

// Like the project and insight detail routes, the page reads its params per request and opts out of instant-navigation validation.
export const instant = false;

// Only the leaders in leaders.ts exist. Any other slug calls notFound() below, which is a real 404.
// (dynamicParams is not set: cacheComponents rejects that segment option.)
export function generateStaticParams() {
  return leaderProfiles.map((profile) => ({ slug: profile.slug }));
}

// Noindex matches the About page until the About content is approved (see lib/website/routes.ts).
// Unknown slugs call notFound() here as well: metadata resolves before the response streams, so the status is a real 404
// in production (the same pattern as the project detail route). The page body repeats the check for the render itself.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const profile = getLeaderProfile((await params).slug);
  if (!profile) notFound();
  return { title: profile.fullName, description: profile.bio[0], robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default async function LeaderPage({ params }: { params: Promise<{ slug: string }> }) {
  const profile = getLeaderProfile((await params).slug);
  if (!profile) notFound();
  return <LeaderDetail profile={profile} />;
}
