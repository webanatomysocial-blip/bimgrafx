import Image from "next/image";
import type { ReactNode } from "react";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { joinClasses } from "@/lib/join-classes";
import { Section } from "@/components/website/shared/Section/Section";
import { contactEnquiry } from "@/content/website";
import { socialIconFor, usableSocialLinks } from "@/content/website/social-icons";
import type { SettingsValues, TaxonomyItem } from "@/lib/api/types";
import { liveHref } from "@/lib/website/routes";
import styles from "./ContactEnquiry.module.css";

type ContactEnquiryProps = {
  socialLinks: SettingsValues["socialLinks"];
  contactEmail: string | null;
  contactPhone: string | null;
  services: readonly TaxonomyItem[];
};

// Follow row, office map (left) and the enquiry form (right). Fields are shown, but the form cannot be sent yet:
// the submit control is disabled and a notice says so. No endpoint exists, so no success message is shown.
export function ContactEnquiry({ socialLinks, contactEmail, contactPhone, services }: ContactEnquiryProps) {
  const social = usableSocialLinks(socialLinks).map((link) => ({ ...link, icon: socialIconFor(link) }));
  const reachBy = [contactEmail, contactPhone].filter(Boolean).join(" or ");
  const termsHref = liveHref("/terms-of-use");
  const privacyHref = liveHref("/privacy-policy");

  return (
    <Section className={styles.section} label="Enquiry">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.split}>
          <div className={styles.side}>
            <div className={styles.follow}>
              <p className={styles.followLabel}>{contactEnquiry.followLabel}</p>
              {social.length > 0 ? (
                <ul className={styles.socialList}>
                  {social.map((link) => (
                    <li key={link.url}>
                      <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.label} className={styles.socialLink}>
                        {link.icon ? (
                          <Image src={link.icon} alt="" width={16} height={16} unoptimized />
                        ) : (
                          link.label
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            {/* The 1px frame is the reference's border (sampled #e3e3e3 on white). */}
            <div className={styles.mapFrame}>
              <Image
                src="/assets/contact/map.webp"
                alt="Map of the regions where bimgrafX works: India, UAE and USA highlighted"
                width={1488}
                height={1057}
                sizes="(max-width: 1199px) 100vw, 45vw"
                className={styles.map}
              />
            </div>
          </div>

          <form className={styles.form} aria-label="Enquiry form">
            <Field id="contact-name" label={contactEnquiry.fields.name.label}>
              <input id="contact-name" name="name" type="text" autoComplete="name" placeholder={contactEnquiry.fields.name.placeholder} className={styles.input} />
            </Field>
            <Field id="contact-phone" label={contactEnquiry.fields.phone.label}>
              <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder={contactEnquiry.fields.phone.placeholder} className={styles.input} />
            </Field>
            <Field id="contact-email" label={contactEnquiry.fields.email.label}>
              <input id="contact-email" name="email" type="email" autoComplete="email" placeholder={contactEnquiry.fields.email.placeholder} className={styles.input} />
            </Field>
            <Field id="contact-service" label={contactEnquiry.serviceLabel}>
              <span className={styles.selectWrap}>
                <select id="contact-service" name="service" defaultValue="" className={joinClasses(styles.input, styles.select)}>
                  <option value="" disabled>
                    {contactEnquiry.serviceEmpty}
                  </option>
                  {services.map((service) => (
                    <option key={service.slug} value={service.slug}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </span>
            </Field>
            <Field id="contact-message" label={contactEnquiry.messageLabel}>
              <textarea id="contact-message" name="message" placeholder={contactEnquiry.messagePlaceholder} className={styles.textarea} />
            </Field>

            <div className={styles.submitRow}>
              <button type="submit" disabled aria-describedby="contact-unavailable" className={styles.submit}>
                <span className={styles.submitLabel}>{contactEnquiry.submitLabel}</span>
                <span className={styles.submitArrow} aria-hidden="true">
                  <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.submitIcon} />
                </span>
              </button>
            </div>
            <p id="contact-unavailable" className={styles.notice}>
              {contactEnquiry.unavailable}
              {reachBy ? ` Please contact us by ${reachBy}.` : null}
            </p>

            <p className={styles.consent}>
              {contactEnquiry.consent.before}{" "}
              {termsHref ? (
                <a href={termsHref} className={styles.consentLink}>
                  {contactEnquiry.consent.terms}
                </a>
              ) : (
                <span className={styles.consentText}>{contactEnquiry.consent.terms}</span>
              )}{" "}
              and{" "}
              {privacyHref ? (
                <a href={privacyHref} className={styles.consentLink}>
                  {contactEnquiry.consent.privacy}
                </a>
              ) : (
                <span className={styles.consentText}>{contactEnquiry.consent.privacy}</span>
              )}
            </p>
          </form>
        </div>
      </Container>
    </Section>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children}
    </div>
  );
}
