import Link from "next/link";
import { getSupabase } from "../../lib/session";
import { ResetForm } from "./ResetForm";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { LangSwitch } from "../../lib/lang-switch";

export default async function ResetPasswordPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="centered">
      <div className="login-card">
        <img src={logoSrc(locale, "light")} alt="Click26" className="login-logo" />
        <h1>{d.reset.title}</h1>
        {user ? (
          <ResetForm d={d} />
        ) : (
          <>
            <p className="err">{d.reset.invalid}</p>
            <p><Link href="/login/forgot">{d.reset.requestNew}</Link></p>
          </>
        )}
        <LangSwitch locale={locale} />
      </div>
    </div>
  );
}
