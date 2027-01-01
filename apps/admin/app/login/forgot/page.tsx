import Link from "next/link";
import { ForgotForm } from "./ForgotForm";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor, logoSrc } from "../../../lib/i18n";
import { LangPills } from "../../../lib/lang-switch";

export default async function ForgotPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const { error } = await searchParams;
  return (
    <div id="login">
      <div className="brand">
        <picture className="lg">
          <source media="(prefers-color-scheme:dark)" srcSet={logoSrc(locale, "dark")} />
          <img src={logoSrc(locale, "light")} alt="Click26" />
        </picture>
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
      <div id="lf">
        <h1>{d.forgot.title}</h1>
        <p className="m">{d.forgot.note}</p>
        {error === "link" && <p className="err" role="alert">{d.forgot.linkError}</p>}
        <ForgotForm d={d} />
        <p><Link className="link" href="/login">{d.forgot.backLogin}</Link></p>
        <LangPills locale={locale} />
      </div>
    </div>
  );
}
