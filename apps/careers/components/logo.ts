import type { Locale } from "@click26/shared";

/** Arabic interface shows the Arabic wordmark; French shows the Latin one. */
export function logoSrc(locale: Locale, tone: "dark" | "light"): string {
  return locale === "ar" ? `/logo-ar-${tone}.png` : `/logo-${tone}.png`;
}
