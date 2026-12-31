import { cookies } from "next/headers";
import { ADMIN_LOCALE_COOKIE, parseLocale, type AdminLocale } from "./i18n";

/** Current admin UI language, from the cookie set by the language switch. Arabic by default. */
export async function getAdminLocale(): Promise<AdminLocale> {
  const store = await cookies();
  return parseLocale(store.get(ADMIN_LOCALE_COOKIE)?.value);
}
