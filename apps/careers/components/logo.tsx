import type { Locale } from "@click26/shared";

/**
 * Click26 wordmark. Two versions are rendered: navy for the day theme and white for the night theme.
 * CSS (see globals.css) shows the one that matches data-theme on <html>.
 */
export function BrandLogo({ locale, className }: { locale: Locale; className?: string }) {
  const day = locale === "ar" ? "/logo-ar-light.png" : "/logo-light.png";
  const night = locale === "ar" ? "/logo-ar-dark.png" : "/logo-dark.png";
  const latin = locale === "ar" ? "" : " brand-latin";
  return (
    <>
      <img src={day} alt="Click26" className={`brand-day${latin} ${className ?? ""}`} />
      <img src={night} alt="" aria-hidden="true" className={`brand-night${latin} ${className ?? ""}`} />
    </>
  );
}
