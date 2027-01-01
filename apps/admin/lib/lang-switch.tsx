import { setAdminLocale } from "./locale-actions";
import { ADMIN_LOCALES, type AdminLocale } from "./i18n";

const NAMES: Record<AdminLocale, string> = { ar: "العربية", fr: "Français" };

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4" ry="9.5" />
      <path d="M2.5 12h19M4.5 7.5h15M4.5 16.5h15" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg className="lang-chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/** Two language pills side by side (modèle v3), French first. Each choice is a form that saves the cookie. */
export function LangPills({ locale }: { locale: AdminLocale }) {
  const order: AdminLocale[] = ["fr", "ar"];
  return (
    <div className="langs">
      {order.map((l) => (
        <form key={l} action={setAdminLocale}>
          <input type="hidden" name="locale" value={l} />
          <button type="submit" lang={l} className={l === locale ? "on" : ""} aria-current={l === locale ? "true" : undefined}>
            {NAMES[l]}
          </button>
        </form>
      ))}
    </div>
  );
}

/** Language button for the admin: globe + current language + chevron. Each choice is a form that saves the cookie. */
export function LangSwitch({ locale }: { locale: AdminLocale }) {
  return (
    <details className="lang-menu light">
      <summary className="lang-btn" aria-label={NAMES[locale]}>
        <GlobeIcon />
        <span lang={locale}>{NAMES[locale]}</span>
        <Chevron />
      </summary>
      <ul className="lang-list">
        {ADMIN_LOCALES.map((l) => (
          <li key={l}>
            <form action={setAdminLocale}>
              <input type="hidden" name="locale" value={l} />
              <button type="submit" lang={l} aria-current={l === locale ? "true" : undefined}>{NAMES[l]}</button>
            </form>
          </li>
        ))}
      </ul>
    </details>
  );
}
