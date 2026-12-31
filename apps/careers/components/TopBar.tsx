import Link from "next/link";
import type { Locale } from "@click26/shared";
import { LangMenu } from "./LangMenu";
import { logoSrc } from "./logo";

/** Fixed top bar shared by the job pages. Logo (links to home) at the start, language button at the end (right in Arabic, left in French). */
export function TopBar({ locale, hrefFor }: { locale: Locale; hrefFor: (l: Locale) => string }) {
  return (
    <header className="topbar-fixed">
      <div className="topbar-inner" dir={locale === "ar" ? "rtl" : "ltr"}>
        <Link href={`/${locale}`} className="hero-logo" aria-label="Click26">
          <img src={logoSrc(locale, "dark")} alt="Click26" />
        </Link>
        <LangMenu current={locale} tone="dark" hrefFor={hrefFor} />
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
