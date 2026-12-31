"use server";

import { redirect } from "next/navigation";
import { getSupabase } from "../../lib/session";

export type ResetState = { error?: string } | null;

export async function setNewPassword(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" };
  if (password !== confirm) return { error: "كلمتا المرور غير متطابقتين" };

  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "الرابط منتهي أو غير صالح، اطلب رابطاً جديداً" };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "تعذّر تحديث كلمة المرور، حاول مرة أخرى" };
  redirect("/");
}
