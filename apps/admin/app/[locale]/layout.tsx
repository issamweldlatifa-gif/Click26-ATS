import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, LOCALE_DIR, LOCALES, type Locale } from "@click26/shared";
import "../globals.css";

const NAV = {
  ar: { dashboard: "الرئيسية", applications: "الطلبات", switch: "Français" },
  fr: { dashboard: "Accueil", applications: "Candidatures", switch: "العربية" },
} as const;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const n = NAV[typed];
  const other: Locale = typed === "ar" ? "fr" : "ar";
  return (
    <html lang={typed} dir={LOCALE_DIR[typed]}>
      <body>
        <div className="shell">
          <aside className="sidebar">
            <img src="/logo.jpg" alt="Click26" />
            <nav>
              <Link href={`/${typed}`}>{n.dashboard}</Link>
              <Link href={`/${typed}/applications`}>{n.applications}</Link>
                          </nav>
          </aside>
          <div className="content">
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
              <Link className="lang" href={`/${other}`}>{n.switch}</Link>
            </div>
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
