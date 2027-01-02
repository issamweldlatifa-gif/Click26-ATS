import Link from "next/link";
import { LOCALES, type Locale } from "@click26/shared";

const NAMES: Record<Locale, string> = { ar: "العربية", fr: "Français" };
const CODES: Record<Locale, string> = { ar: "AR", fr: "FR" };

/** Globe icon, same style as the approved language button. */
export function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4" ry="9.5" />
      <path d="M2.5 12h19M4.5 7.5h15M4.5 16.5h15" />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg className="lang-chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/** Language button: globe + current language + chevron. Opens a list of the other languages. Works without JavaScript. */
export function LangMenu({ current, hrefFor }: { current: Locale; hrefFor: (l: Locale) => string }) {
  return (
    <details className="lang-menu">
      <summary className="lang-btn" aria-label={NAMES[current]}>
        <GlobeIcon />
        <span lang={current} className="lang-name">{NAMES[current]}</span>
        <span className="lang-code" aria-hidden="true">{CODES[current]}</span>
        <Chevron />
      </summary>
      <ul className="lang-list">
        {LOCALES.map((l) => (
          <li key={l}>
            <Link href={hrefFor(l)} lang={l} aria-current={l === current ? "true" : undefined}>
              {NAMES[l]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
