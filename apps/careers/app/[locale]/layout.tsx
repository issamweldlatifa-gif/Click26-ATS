import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCopy, isLocale, LOCALE_DIR, LOCALES, type Locale } from "@click26/shared";
import "../globals.css";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const other: Locale = typed === "ar" ? "fr" : "ar";
  return (
    <html lang={typed} dir={LOCALE_DIR[typed]}>
      <body>
        <main>{children}</main>
        <footer className="footer">
          <div className="container">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img src="/logo.jpg" alt="Click26" />
              <span>{t.tagline}</span>
            </div>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <span>{t.footerCity}</span>
              <span>•</span>
              <span>{t.footerCopy}</span>
              <Link href={`/${other}`} style={{ marginInlineStart: 12, color: "#111", fontWeight: 600 }}>
                {getCopy(other).nav.home}
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
