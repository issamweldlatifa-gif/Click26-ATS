"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, null);
  return (
    <form action={action} className="login-form">
      <label>
        البريد الإلكتروني
        <input name="email" type="email" required dir="ltr" autoComplete="email" />
      </label>
      <label>
        كلمة المرور
        <input name="password" type="password" required dir="ltr" autoComplete="current-password" />
      </label>
      {state?.error && <p className="err">{state.error}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "…" : "دخول"}
      </button>
      <a className="muted" href="/login/forgot">نسيت كلمة المرور؟</a>
    </form>
  );
}
