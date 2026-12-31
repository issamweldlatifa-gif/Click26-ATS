"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, type LoginState } from "./actions";
import type { AdminDict } from "../../lib/i18n";

export function LoginForm({ d, lang }: { d: AdminDict; lang: "ar" | "fr" }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, null);
  const error = state?.error === "missing" ? d.login.errMissing : state?.error === "invalid" ? d.login.errInvalid : null;
  return (
    <form action={action} className="login-form">
      <label>
        {d.login.email}
        <input name="email" type="email" required dir="ltr" autoComplete="email" />
      </label>
      <label>
        {d.login.password}
        <input name="password" type="password" required dir="ltr" autoComplete="current-password" />
      </label>
      {error && <p className="err">{error}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "…" : d.login.signIn}
      </button>
      <Link className="muted" href="/login/forgot" lang={lang}>{d.login.forgot}</Link>
    </form>
  );
}
