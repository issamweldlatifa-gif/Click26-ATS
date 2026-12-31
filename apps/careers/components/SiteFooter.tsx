import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";

/** Site footer. Shown on every page except the full-screen home hero. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getCopy(locale);
  const other: Locale = locale === "ar" ? "fr" : "ar";
  return (
    <footer className="footer">
      <div className="container">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src="/logo-light.png" alt="Click26" className="footer-logo" />
          <span>{t.tagline}</span>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <span>{t.footerCity}</span>
          <span>•</span>
          <span>{t.footerCopy}</span>
          <Link href={`/${other}`} style={{ marginInlineStart: 12, color: "#111", fontWeight: 600 }}>
            {getCopy(other).nav.home}
          </Link>
        </div>
      </div>
    </footer>
  );
}
