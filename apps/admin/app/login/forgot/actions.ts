"use server";

import { getSupabase } from "../../../lib/session";
import { publicAdminUrl } from "../../../lib/origin";

export type ForgotState = { sent?: boolean; error?: "email" } | null;

export async function requestReset(_prev: ForgotState, formData: FormData): Promise<ForgotState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "email" };

  const supabase = await getSupabase();
  // Same response whether or not the account exists, so the form cannot be used to probe accounts.
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${publicAdminUrl()}/auth/callback?next=/reset-password`,
  });
  return { sent: true };
}
