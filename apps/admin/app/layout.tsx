import type { ReactNode } from "react";
import "./globals.css";
import { getAdminLocale } from "../lib/locale";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getAdminLocale();
  return (
    <html lang={locale} dir={locale === "fr" ? "ltr" : "rtl"}>
      <body>{children}</body>
    </html>
  );
}
