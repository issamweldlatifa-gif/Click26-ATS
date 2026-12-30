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
        <header className="header">
          <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <Link href={`/${typed}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src="/logo.jpg" alt="Click26" />
              <span className="nav-links" style={{ color: "#6b6b6b" }}>{t.brandTagline}</span>
            </Link>
            <nav className="nav-links">
              <Link className="lang" href={`/${other}`}>{t.switchLocale}</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
