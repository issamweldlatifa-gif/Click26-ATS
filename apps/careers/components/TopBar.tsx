import Link from "next/link";
import type { Locale } from "@click26/shared";
import { LangMenu } from "./LangMenu";

/** Fixed top bar shared by the job pages. Logo (links to home) on the left, language button on the right. */
export function TopBar({ locale, hrefFor }: { locale: Locale; hrefFor: (l: Locale) => string }) {
  return (
    <header className="topbar-fixed">
      <div className="topbar-inner">
        <Link href={`/${locale}`} className="hero-logo" aria-label="Click26">
          <img src="/logo-dark.png" alt="Click26" />
        </Link>
        <LangMenu current={locale} tone="dark" hrefFor={hrefFor} />
      </div>
    </header>
  );
}

/** Yellow arrow: points forward in the reading direction (left in Arabic, right in French). */
export function ForwardArrow() {
  return (
    <svg className="hero-cta-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
