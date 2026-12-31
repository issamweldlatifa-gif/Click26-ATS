import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";
import { logoSrc } from "./logo";

/** Site footer. Shown on every page except the full-screen home hero. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  const other: Locale = locale === "ar" ? "fr" : "ar";
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-brand">
          <img src={logoSrc(locale, "dark")} alt="Click26" className="footer-logo" />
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
