"use client";

import { useActionState } from "react";
import { setNewPassword, type ResetState } from "./actions";
import type { AdminDict } from "../../lib/i18n";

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
      <label>
        {d.reset.newPass}
        <input name="password" type="password" required minLength={10} dir="ltr" autoComplete="new-password" />
      </label>
      <label>
        {d.reset.confirm}
        <input name="confirm" type="password" required minLength={10} dir="ltr" autoComplete="new-password" />
      </label>
      {state?.error && <p className="err">{messages[state.error]}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "…" : d.reset.save}
      </button>
    </form>
  );
}
