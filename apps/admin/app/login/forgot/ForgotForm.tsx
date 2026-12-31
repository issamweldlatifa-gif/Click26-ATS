"use client";

import { useActionState } from "react";
import { requestReset, type ForgotState } from "./actions";

export function ForgotForm() {
  const [state, action, pending] = useActionState<ForgotState, FormData>(requestReset, null);
  if (state?.sent) {
    return <p className="ok">إذا كان البريد مسجّلاً، ستصلك رسالة فيها رابط تعيين كلمة المرور.</p>;
  }
  return (
    <form action={action} className="login-form">
      <label>
        البريد الإلكتروني
        <input name="email" type="email" required dir="ltr" autoComplete="email" />
      </label>
      {state?.error && <p className="err">{state.error}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "…" : "إرسال رابط التعيين"}
      </button>
    </form>
  );
}
