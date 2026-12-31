import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";
import { CONTACT } from "../lib/contact-info";
import { logoSrc } from "./logo";

function Social({ href, label }: { href: string; label: string }) {
  return (
    <a className="footer-social" href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  );
}

/** Site footer. Shown on every page except the full-screen home hero. Contact items appear only when filled in. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  const f = t.footer;
  const phoneDigits = CONTACT.phone.replace(/\D/g, "");
  const waDigits = CONTACT.whatsapp.replace(/\D/g, "");
  const hasContact = !!(CONTACT.phone || CONTACT.whatsapp || CONTACT.email || CONTACT.address);
  const hasSocial = !!(CONTACT.facebook || CONTACT.instagram || CONTACT.linkedin);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col footer-brand-col">
          <img src={logoSrc(locale, "light")} alt="Click26" className="footer-logo" />
          <p className="footer-tagline">{t.tagline}</p>
          <p className="footer-city">{t.footerCity}</p>
        </div>

        <nav className="footer-col" aria-label={f.quickLinks}>
          <h2 className="footer-heading">{f.quickLinks}</h2>
          <Link href={`/${locale}`}>{t.nav.home}</Link>
          <Link href={`/${locale}/jobs`}>{t.nav.jobs}</Link>
        </nav>

        {hasContact && (
          <div className="footer-col">
            <h2 className="footer-heading">{f.contact}</h2>
            {CONTACT.phone && <a href={`tel:+${phoneDigits}`} dir="ltr">{CONTACT.phone}</a>}
            {CONTACT.whatsapp && (
              <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noreferrer">{f.whatsapp}</a>
            )}
            {CONTACT.email && <a href={`mailto:${CONTACT.email}`} dir="ltr">{CONTACT.email}</a>}
            {CONTACT.address && <span>{CONTACT.address}</span>}
          </div>
        )}

        {hasSocial && (
          <div className="footer-col">
            <h2 className="footer-heading">{f.follow}</h2>
            {CONTACT.facebook && <Social href={CONTACT.facebook} label="Facebook" />}
            {CONTACT.instagram && <Social href={CONTACT.instagram} label="Instagram" />}
            {CONTACT.linkedin && <Social href={CONTACT.linkedin} label="LinkedIn" />}
          </div>
        )}
      </div>

      <div className="container footer-bottom">
        <span>{f.rights} · {t.footerCopy}</span>
        <Link href={`/${locale}/privacy`}>{f.privacy}</Link>
      </div>
    </footer>
  );
}
