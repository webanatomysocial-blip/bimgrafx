// Icon files for the CMS social links. Each glyph is the original reference artwork (sprite symbols, see docs/PUBLIC-ASSETS.md).
// Any other link shows its text label.
const socialIconFiles = [
  { match: /instagram/i, src: "/assets/icons/social/instagram.svg" },
  { match: /youtube/i, src: "/assets/icons/social/youtube.svg" },
  { match: /linkedin/i, src: "/assets/icons/social/linkedin.svg" },
  { match: /facebook/i, src: "/assets/icons/social/facebook.svg" },
  { match: /whatsapp/i, src: "/assets/icons/social/whatsapp.svg" },
] as const;

// The footer "Follow" list in the reference: four text links, in this order.
export const footerFollowPlatforms = ["Instagram", "LinkedIn", "YouTube", "Facebook"] as const;

type SocialLink = { label: string; url: string };

// A link without a destination is not rendered, so no empty or fake link appears.
export function usableSocialLinks(links: readonly SocialLink[]): SocialLink[] {
  return links.filter((link) => link.url.trim().length > 0);
}

export function socialIconFor(link: SocialLink): string | null {
  const text = `${link.label} ${link.url}`;
  return socialIconFiles.find((icon) => icon.match.test(text))?.src ?? null;
}

// One row per footer platform. The URL comes only from the CMS; a platform with no CMS link is shown as plain text.
export function followListFor(links: readonly SocialLink[]): { label: string; url: string | null }[] {
  const usable = usableSocialLinks(links);
  return footerFollowPlatforms.map((platform) => {
    const needle = platform.toLowerCase();
    const match = usable.find((link) => `${link.label} ${link.url}`.toLowerCase().includes(needle));
    return { label: platform, url: match?.url ?? null };
  });
}

// The menu's social row: the reference shows these five glyphs, in this order, whatever the CMS holds.
// A glyph is a link only when the CMS holds a URL for its platform. No URL is invented here.
export const menuSocialPlatforms = ["YouTube", "LinkedIn", "Instagram", "Facebook", "WhatsApp"] as const;

export function menuSocialRowFor(links: readonly SocialLink[]): { platform: string; icon: string; url: string | null }[] {
  const usable = usableSocialLinks(links);
  return menuSocialPlatforms.map((platform) => {
    const needle = platform.toLowerCase();
    const match = usable.find((link) => `${link.label} ${link.url}`.toLowerCase().includes(needle));
    return { platform, icon: socialIconFor({ label: platform, url: "" }) ?? "", url: match?.url ?? null };
  });
}
