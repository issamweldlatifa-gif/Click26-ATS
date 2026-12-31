import Link from "next/link";
import { getCopy, type Locale } from "@click26/shared";
import { LangMenu } from "./LangMenu";
import { ThemeToggle } from "./ThemeToggle";
import { BrandLogo } from "./logo";

/** Fixed top bar shared by the job pages. Logo at the start, theme switch and language button at the end. */
export function TopBar({ locale, hrefFor }: { locale: Locale; hrefFor: (l: Locale) => string }) {
  const t = getCopy(locale);
  return (
    <header className="topbar-fixed">
      <div className="topbar-inner" dir={locale === "ar" ? "rtl" : "ltr"}>
        <Link href={`/${locale}`} className="hero-logo" aria-label="Click26">
          <BrandLogo locale={locale} />
        </Link>
        <div className="top-actions">
          <ThemeToggle label={t.themeLabel} />
          <LangMenu current={locale} hrefFor={hrefFor} />
        </div>
      </div>
    </header>
  );
}

/** Triple chevron from the approved reference. Points forward in the reading direction (flipped in Arabic). */
export function ChevronsArrow() {
  return (
    <svg className="chevrons-arrow" viewBox="0 0 32 20" aria-hidden="true">
      <path fill="currentColor" d="M0 0h6l8 10-8 10H0l8-10zM9 0h6l8 10-8 10H9l8-10zM18 0h6l8 10-8 10h-6l8-10z" />
    </svg>
  );
}
