import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";
import { BrandLogo } from "./logo";

/**
 * Compact site footer, shown on every page except the full-screen home hero.
 * A single row: wordmark, copyright, and the privacy link — per the candidates design model.
 */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  const f = t.footer;

  return (
    <footer className="footer">
      <div className="container footer-compact">
        <div className="footer-brand-row">
          <BrandLogo locale={locale} className="footer-logo" />
          <span className="footer-copy">{t.footerCopy} {new Date().getFullYear()}</span>
        </div>
        <nav className="footer-legal" aria-label={f.legal}>
          <Link href={`/${locale}/privacy`}>{f.privacy}</Link>
        </nav>
      </div>
    </footer>
  );
}
