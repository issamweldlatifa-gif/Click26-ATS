"use client";

import { useActionState } from "react";
import { setNewPassword, type ResetState } from "./actions";

export function ResetForm() {
  const [state, action, pending] = useActionState<ResetState, FormData>(setNewPassword, null);
  return (
    <form action={action} className="login-form">
      <label>
        كلمة المرور الجديدة
        <input name="password" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
      </label>
      <label>
        تأكيد كلمة المرور
        <input name="confirm" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
      </label>
      {state?.error && <p className="err">{state.error}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "…" : "حفظ كلمة المرور"}
      </button>
    </form>
  );
}
