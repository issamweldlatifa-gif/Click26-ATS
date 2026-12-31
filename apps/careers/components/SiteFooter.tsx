import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";

/** Site footer. Shown on every page except the full-screen home hero. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  const other: Locale = locale === "ar" ? "fr" : "ar";
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-brand">
          <img src="/logo-dark.png" alt="Click26" className="footer-logo" />
          <span>{t.tagline}</span>
        </div>
        <div className="footer-meta">
          <span>{t.footerCity}</span>
          <span>•</span>
          <span>{t.footerCopy}</span>
          <Link href={`/${other}`} className="footer-link">
            {getCopy(other).nav.home}
          </Link>
        </div>
      </div>
    </footer>
  );
}
