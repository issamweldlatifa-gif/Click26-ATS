"use client";

import { useActionState } from "react";
import { requestReset, type ForgotState } from "./actions";
import type { AdminDict } from "../../../lib/i18n";

const MAIL = "M3 5h18v14H3zM3 6l9 7 9-7";

function Ico({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function ForgotForm({ d }: { d: AdminDict }) {
  const [state, action, pending] = useActionState<ForgotState, FormData>(requestReset, null);
  if (state?.sent) return <p className="ok" role="status">{d.forgot.sent}</p>;
  return (
    <form action={action} className="login-form">
      <label htmlFor="em">{d.login.email}</label>
      <div className="field">
        <Ico d={MAIL} />
        <input id="em" name="email" type="email" required dir="ltr" autoComplete="email" />
      </div>
      {state?.error && <p className="err" role="alert">{d.forgot.errEmail}</p>}
      <button className="pri" type="submit" disabled={pending}>
        {pending ? "…" : d.forgot.send}
      </button>
    </form>
  );
}
