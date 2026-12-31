"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_LOCALE_COOKIE, parseLocale } from "./i18n";

export async function setAdminLocale(formData: FormData) {
  const locale = parseLocale(String(formData.get("locale") ?? ""));
  const store = await cookies();
  store.set(ADMIN_LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: false });
  revalidatePath("/", "layout");
}
