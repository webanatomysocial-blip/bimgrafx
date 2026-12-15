import type { RowDataPacket } from "mysql2";
import { db, withTransaction } from "../config/database";
import type { AuthContext } from "../models";
import { logActivity } from "./activity.service";
import { scheduleRevalidation } from "./revalidation.service";
import { assertImageIds, mapImage, imageColumns, type PublicImage } from "./media.service";

type SettingsInput = {
  siteName?: string | null;
  siteDescription?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  officeAddress?: string | null;
  socialLinks?: { label: string; url: string }[];
  defaultSeoTitle?: string | null;
  defaultSeoDescription?: string | null;
  defaultSocialImageId?: number | null;
  defaultLogoId?: number | null;
  googleSiteVerification?: string | null;
  bingSiteVerification?: string | null;
  blogPageSize?: number;
  portfolioPageSize?: number;
};

/** Stored as key/value rows. Each camelCase API field maps to one setting_key. */
const KEYS: Record<keyof SettingsInput, string> = {
  siteName: "site_name",
  siteDescription: "site_description",
  contactEmail: "contact_email",
  contactPhone: "contact_phone",
  officeAddress: "office_address",
  socialLinks: "social_links",
  defaultSeoTitle: "default_seo_title",
  defaultSeoDescription: "default_seo_description",
  defaultSocialImageId: "default_social_image_id",
  defaultLogoId: "default_logo_id",
  googleSiteVerification: "google_site_verification",
  bingSiteVerification: "bing_site_verification",
  blogPageSize: "blog_page_size",
  portfolioPageSize: "portfolio_page_size",
};

const DEFAULTS = {
  siteName: "Bimgrafx",
  siteDescription: null,
  contactEmail: null,
  contactPhone: null,
  officeAddress: null,
  socialLinks: [] as { label: string; url: string }[],
  defaultSeoTitle: null,
  defaultSeoDescription: null,
  defaultSocialImageId: null as number | null,
  defaultLogoId: null as number | null,
  googleSiteVerification: null as string | null,
  bingSiteVerification: null as string | null,
  blogPageSize: 9,
  portfolioPageSize: 12,
};

function parseSocialLinks(raw: string | undefined): { label: string; url: string }[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

async function readRaw(): Promise<Map<string, string>> {
  const [rows] = await db.query<RowDataPacket[]>("SELECT setting_key, setting_value FROM settings");
  return new Map(rows.map((r) => [String(r.setting_key), r.setting_value === null ? "" : String(r.setting_value)]));
}

function fromRaw(raw: Map<string, string>) {
  const text = (k: keyof SettingsInput) => {
    const v = raw.get(KEYS[k]);
    return v === undefined || v === "" ? DEFAULTS[k as keyof typeof DEFAULTS] : v;
  };
  const id = (k: keyof SettingsInput) => {
    const v = raw.get(KEYS[k]);
    return v ? Number(v) : null;
  };
  const num = (k: keyof SettingsInput, fallback: number) => {
    const v = raw.get(KEYS[k]);
    return v ? Number(v) : fallback;
  };
  return {
    siteName: text("siteName") as string,
    siteDescription: text("siteDescription") as string | null,
    contactEmail: text("contactEmail") as string | null,
    contactPhone: text("contactPhone") as string | null,
    officeAddress: text("officeAddress") as string | null,
    socialLinks: parseSocialLinks(raw.get(KEYS.socialLinks)),
    defaultSeoTitle: text("defaultSeoTitle") as string | null,
    defaultSeoDescription: text("defaultSeoDescription") as string | null,
    defaultSocialImageId: id("defaultSocialImageId"),
    defaultLogoId: id("defaultLogoId"),
    googleSiteVerification: text("googleSiteVerification") as string | null,
    bingSiteVerification: text("bingSiteVerification") as string | null,
    blogPageSize: num("blogPageSize", DEFAULTS.blogPageSize),
    portfolioPageSize: num("portfolioPageSize", DEFAULTS.portfolioPageSize),
  };
}

export async function getAdminSettings() {
  return fromRaw(await readRaw());
}

export async function updateSettings(input: SettingsInput, auth: AuthContext, ip: string | null) {
  await assertImageIds([input.defaultSocialImageId, input.defaultLogoId].filter((v): v is number => Boolean(v)));

  const entries = (Object.keys(input) as (keyof SettingsInput)[]).filter((k) => input[k] !== undefined);
  if (entries.length === 0) return fromRaw(await readRaw());

  await withTransaction(async (conn) => {
    for (const key of entries) {
      const value = input[key];
      let stored: string;
      if (key === "socialLinks") stored = JSON.stringify(value);
      else if (value === null || value === undefined) stored = "";
      else stored = String(value);

      await conn.query(
        "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
        [KEYS[key], stored],
      );
    }
  });

  // Log which fields changed, never their values.
  scheduleRevalidation(["settings"]);
  await logActivity({
    userId: auth.user.id,
    action: "settings.updated",
    entityType: "settings",
    summary: `Updated: ${entries.map((k) => KEYS[k]).join(", ")}`,
    ipAddress: ip,
  });
  return fromRaw(await readRaw());
}

/** Non-sensitive subset for the public website. Every stored setting is site content, not a secret. */
export async function getPublicSettings() {
  const s = fromRaw(await readRaw());
  const [images] = await db.query<RowDataPacket[]>(
    `SELECT ${imageColumns("m", "m_")} FROM media m WHERE m.id IN (?)`,
    [[s.defaultSocialImageId ?? 0, s.defaultLogoId ?? 0]],
  );
  const byId = new Map<number, PublicImage>();
  for (const row of images) {
    const image = mapImage(row, "m_");
    if (image) byId.set(image.id, image);
  }
  return {
    siteName: s.siteName,
    siteDescription: s.siteDescription,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    officeAddress: s.officeAddress,
    socialLinks: s.socialLinks,
    defaultSeoTitle: s.defaultSeoTitle,
    defaultSeoDescription: s.defaultSeoDescription,
    defaultSocialImage: s.defaultSocialImageId ? byId.get(s.defaultSocialImageId) ?? null : null,
    defaultLogo: s.defaultLogoId ? byId.get(s.defaultLogoId) ?? null : null,
    googleSiteVerification: s.googleSiteVerification,
    bingSiteVerification: s.bingSiteVerification,
    blogPageSize: s.blogPageSize,
    portfolioPageSize: s.portfolioPageSize,
  };
}

