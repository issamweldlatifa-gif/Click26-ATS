import Link from "next/link";
import { ForgotForm } from "./ForgotForm";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor } from "../../../lib/i18n";
import { LangSwitch } from "../../../lib/lang-switch";

export default async function ForgotPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const { error } = await searchParams;
  return (
    <div className="centered">
      <div className="login-card">
        <img src="/logo-light.png" alt="Click26" className="login-logo" />
        <h1>{d.forgot.title}</h1>
        <p className="muted">{d.forgot.note}</p>
        {error === "link" && <p className="err">{d.forgot.linkError}</p>}
        <ForgotForm d={d} />
        <p><Link href="/login">{d.forgot.backLogin}</Link></p>
        <LangSwitch locale={locale} />
      </div>
    </div>
  );
}
