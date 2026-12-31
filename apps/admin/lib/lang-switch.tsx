import { setAdminLocale } from "./locale-actions";
import { dictFor, type AdminLocale } from "./i18n";

/** Small form that flips the admin UI language. Works without JavaScript. */
export function LangSwitch({ locale }: { locale: AdminLocale }) {
  const next: AdminLocale = locale === "ar" ? "fr" : "ar";
  return (
    <form action={setAdminLocale}>
      <input type="hidden" name="locale" value={next} />
      <button className="btn btn-sm" type="submit" lang={next}>{dictFor(locale).switchTo}</button>
    </form>
  );
}
