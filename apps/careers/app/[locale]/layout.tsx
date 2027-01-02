import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, LOCALE_DIR, LOCALES, type Locale } from "@click26/shared";
import "../globals.css";

const THEME_INIT = `(function(){try{if(localStorage.getItem("click26-theme")!=="light"){document.documentElement.dataset.theme="dark";}}catch(e){}})();`;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const fr = locale !== "ar";
  const title = fr ? "Click26 Recrutement — Monastir" : "Click26 — التوظيف | المنستير";
  const description = fr
    ? "Postulez aux offres d'emploi de Click26 à Monastir et en Tunisie : logistique, e-commerce et points relais."
    : "قدّم طلبك لوظائف Click26 في المنستير وتونس: اللوجستيك، التجارة الإلكترونية ونقاط الاستلام.";
  return {
    metadataBase: new URL("https://crutement.click26.tn"),
    title,
    description,
    keywords: fr
      ? ["emploi", "recrutement", "Monastir", "logistique", "e-commerce", "Click26"]
      : ["وظائف", "توظيف", "المنستير", "لوجستيك", "تجارة إلكترونية", "Click26"],
    openGraph: {
      title,
      description,
      type: "website",
      locale: fr ? "fr_FR" : "ar_TN",
      siteName: "Click26",
      images: [{ url: "/hero.jpeg", alt: "Click26" }],
    },
    icons: { icon: "/logo.jpg" },
  };
}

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
