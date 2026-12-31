import { LoginForm } from "./LoginForm";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { LangSwitch } from "../../lib/lang-switch";

export default async function LoginPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  return (
    <div className="centered">
      <div className="login-card">
        <img src={logoSrc(locale, "light")} alt="Click26" className="login-logo" />
        <h1>{d.login.title}</h1>
        <p className="muted">{d.login.note}</p>
        <LoginForm d={d} lang={locale} />
        <div style={{ marginTop: 18 }}><LangSwitch locale={locale} /></div>
      </div>
    </div>
  );
}
