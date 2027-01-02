"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn, type LoginState } from "./actions";
import type { AdminDict } from "../../lib/i18n";

const MAIL = "M3 5h18v14H3zM3 6l9 7 9-7";
const LOCK = "M6 10h12v11H6zM8 10V7a4 4 0 018 0v3";
const EYE = "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6";

function Ico({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function LoginForm({ d, lang }: { d: AdminDict; lang: "ar" | "fr" }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, null);
  const [show, setShow] = useState(false);
  const error = state?.error === "missing" ? d.login.errMissing : state?.error === "invalid" ? d.login.errInvalid : null;
  return (
    <form action={action} className="login-form">
      <label htmlFor="em">{d.login.email}</label>
      <div className="field">
        <Ico d={MAIL} />
        <input id="em" name="email" type="email" required dir="ltr" autoComplete="email" />
      </div>

      <label htmlFor="pw">{d.login.password}</label>
      <div className="field">
        <Ico d={LOCK} />
        <input id="pw" name="password" type={show ? "text" : "password"} required dir="ltr" autoComplete="current-password" />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={d.kit.show} aria-pressed={show}>
          <Ico d={EYE} />
        </button>
      </div>

      {error && <p className="err" role="alert">{error}</p>}
      <button className="pri login-submit" type="submit" disabled={pending}>
        {pending ? "…" : d.login.signIn}
      </button>
      <Link className="link" href="/login/forgot" lang={lang}>{d.login.forgot}</Link>
    </form>
  );
}
