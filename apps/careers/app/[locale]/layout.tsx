import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isLocale, LOCALE_DIR, LOCALES, type Locale } from "@click26/shared";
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
  return (
    <html lang={typed} dir={LOCALE_DIR[typed]}>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
