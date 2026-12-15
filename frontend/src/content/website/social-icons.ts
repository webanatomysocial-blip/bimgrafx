// Icon files for the CMS social links. Only platforms with an exported reference glyph have an icon (Instagram, YouTube, Facebook, WhatsApp).
// Any other link shows its text label. X and LinkedIn have no reference glyph and are not drawn here.
const socialIconFiles = [
  { match: /instagram/i, src: "/assets/icons/social/instagram.svg" },
  { match: /youtube/i, src: "/assets/icons/social/youtube.svg" },
  { match: /facebook/i, src: "/assets/icons/social/facebook.svg" },
  { match: /whatsapp/i, src: "/assets/icons/social/whatsapp.svg" },
] as const;

type SocialLink = { label: string; url: string };

// A link without a destination is not rendered, so no empty or fake link appears.
export function usableSocialLinks(links: readonly SocialLink[]): SocialLink[] {
  return links.filter((link) => link.url.trim().length > 0);
}

export function socialIconFor(link: SocialLink): string | null {
  const text = `${link.label} ${link.url}`;
  return socialIconFiles.find((icon) => icon.match.test(text))?.src ?? null;
}
