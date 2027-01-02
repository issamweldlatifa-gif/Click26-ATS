import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { isLocale, LOCALE_DIR, LOCALES, type Locale } from "@click26/shared";
import "../globals.css";

const THEME_INIT = `(function(){try{if(localStorage.getItem("click26-theme")!=="light"){document.documentElement.dataset.theme="dark";}}catch(e){}})();`;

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
    <html lang={typed} dir={LOCALE_DIR[typed]} data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Runs before first paint so the saved theme does not flash. Night is the default; a saved day choice is respected. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
