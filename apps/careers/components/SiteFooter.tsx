import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";
import { CONTACT } from "../lib/contact-info";
import { BrandLogo } from "./logo";

function Social({ href, label }: { href: string; label: string }) {
  return (
    <a className="footer-social" href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  );
}

/**
 * Site footer, shown on every page except the full-screen home hero.
 * Contact and social values come from lib/contact-info.ts. While a value is empty,
 * its column shows a neutral "soon" line instead of a blank gap.
 */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  const f = t.footer;
  const phoneDigits = CONTACT.phone.replace(/\D/g, "");
  const waDigits = CONTACT.whatsapp.replace(/\D/g, "");
  const hasContact = !!(CONTACT.phone || CONTACT.whatsapp || CONTACT.email || CONTACT.address);
  const hasSocial = !!(CONTACT.facebook || CONTACT.instagram || CONTACT.linkedin);

  return (
    <footer className="footer">
      <section className="footer-cta" aria-label={f.ctaTitle}>
        <div className="container footer-cta-inner">
          <h2>{f.ctaTitle}</h2>
          <Link className="btn-blue" href={`/${locale}/jobs`}>
            {f.ctaBtn}
          </Link>
        </div>
      </section>

      <div className="container footer-grid">
        <div className="footer-col footer-brand-col">
          <BrandLogo locale={locale} className="footer-logo" />
          <p className="footer-tagline">{t.tagline}</p>
          <p className="footer-about">{f.about}</p>
          <p className="footer-city">{t.footerCity}</p>
        </div>

        <nav className="footer-col" aria-label={f.quickLinks}>
          <h2 className="footer-heading">{f.quickLinks}</h2>
          <Link href={`/${locale}`}>{t.nav.home}</Link>
          <Link href={`/${locale}/jobs`}>{t.nav.jobs}</Link>
        </nav>

        <div className="footer-col">
          <h2 className="footer-heading">{f.contact}</h2>
          {hasContact ? (
            <>
              {CONTACT.phone && (
                <a href={`tel:+${phoneDigits}`} dir="ltr">{CONTACT.phone}</a>
              )}
              {CONTACT.whatsapp && (
                <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noreferrer">{f.whatsapp}</a>
              )}
              {CONTACT.email && (
                <a href={`mailto:${CONTACT.email}`} dir="ltr">{CONTACT.email}</a>
              )}
              {CONTACT.address && <span>{CONTACT.address}</span>}
            </>
          ) : (
            <span className="footer-soon">{f.soon}</span>
          )}
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">{f.follow}</h2>
          {hasSocial ? (
            <div className="footer-socials">
              {CONTACT.facebook && <Social href={CONTACT.facebook} label="Facebook" />}
              {CONTACT.instagram && <Social href={CONTACT.instagram} label="Instagram" />}
              {CONTACT.linkedin && <Social href={CONTACT.linkedin} label="LinkedIn" />}
            </div>
          ) : (
            <span className="footer-soon">{f.soon}</span>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <span>{f.rights} · {t.footerCopy}</span>
        <nav className="footer-legal" aria-label={f.legal}>
          <Link href={`/${locale}/privacy`}>{f.privacy}</Link>
          <a href="#">{f.backToTop}</a>
        </nav>
      </div>
    </footer>
  );
}
