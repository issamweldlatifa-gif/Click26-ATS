import { LoginForm } from "./LoginForm";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { LangSwitch } from "../../lib/lang-switch";

export default async function LoginPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  return (
    <div className="login-page">
      <div className="brand">
        <img src={logoSrc(locale, "dark")} alt="Click26" height={44} />
        <p>{d.appTagline}</p>
        <svg className="net" viewBox="0 0 320 120" aria-hidden="true">
          <path d="M20 90L90 35L165 70L240 22L300 80M90 35L240 22M20 90L165 70L300 80" />
          <circle cx="20" cy="90" r="6" />
          <circle cx="90" cy="35" r="6" />
          <circle className="hub" cx="165" cy="70" r="10" />
          <circle cx="240" cy="22" r="6" />
          <circle cx="300" cy="80" r="6" />
        </svg>
      </div>
      <div className="login-sheet">
        <h1>{d.login.title}</h1>
        <p className="m">{d.kit.loginSub}</p>
        <LoginForm d={d} lang={locale} />
        <div className="langs"><LangSwitch locale={locale} /></div>
      </div>
    </div>
  );
}
