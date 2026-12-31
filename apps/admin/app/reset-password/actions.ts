"use server";

import { redirect } from "next/navigation";
import { getSupabase } from "../../lib/session";

export type ResetState = { error?: "short" | "mismatch" | "expired" | "update" } | null;

export async function setNewPassword(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 10) return { error: "short" };
  if (password !== confirm) return { error: "mismatch" };

  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "expired" };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "update" };
  redirect("/");
}
