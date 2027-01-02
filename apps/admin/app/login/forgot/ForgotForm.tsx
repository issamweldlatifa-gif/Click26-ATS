"use client";

import { useActionState } from "react";
import { requestReset, type ForgotState } from "./actions";
import type { AdminDict } from "../../../lib/i18n";

export function ForgotForm({ d }: { d: AdminDict }) {
  const [state, action, pending] = useActionState<ForgotState, FormData>(requestReset, null);
  if (state?.sent) return <p className="ok">{d.forgot.sent}</p>;
  return (
    <form action={action} className="login-form">
      <label>
        {d.login.email}
        <input name="email" type="email" required dir="ltr" autoComplete="email" />
      </label>
      {state?.error && <p className="err">{d.forgot.errEmail}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "…" : d.forgot.send}
      </button>
    </form>
  );
}
