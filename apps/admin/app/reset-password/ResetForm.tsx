"use client";

import { useActionState } from "react";
import { setNewPassword, type ResetState } from "./actions";
import type { AdminDict } from "../../lib/i18n";

const LOCK = "M6 10h12v11H6zM8 10V7a4 4 0 018 0v3";

function Ico({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function ResetForm({ d }: { d: AdminDict }) {
  const [state, action, pending] = useActionState<ResetState, FormData>(setNewPassword, null);
  const messages: Record<string, string> = {
    short: d.reset.errShort,
    mismatch: d.reset.errMismatch,
    expired: d.reset.errExpired,
    update: d.reset.errUpdate,
  };
  return (
    <form action={action} className="login-form">
      <label htmlFor="pw1">{d.reset.newPass}</label>
      <div className="field">
        <Ico d={LOCK} />
        <input id="pw1" name="password" type="password" required minLength={10} dir="ltr" autoComplete="new-password" />
      </div>
      <label htmlFor="pw2">{d.reset.confirm}</label>
      <div className="field">
        <Ico d={LOCK} />
        <input id="pw2" name="confirm" type="password" required minLength={10} dir="ltr" autoComplete="new-password" />
      </div>
      {state?.error && <p className="err" role="alert">{messages[state.error]}</p>}
      <button className="pri" type="submit" disabled={pending}>
        {pending ? "…" : d.reset.save}
      </button>
    </form>
  );
}
