"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "../../../../lib/session";

export async function updateStatus(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const comment = String(formData.get("comment") ?? "").trim();
  const { error } = await supabase.rpc("update_application_status", {
    p_application_id: id,
    p_to: status,
    p_comment: comment || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/applications/${id}`);
  revalidatePath("/");
}

export async function updateScore(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  const score = Math.min(5, Math.max(0, Number(formData.get("score") ?? 0)));
  const { error } = await supabase.from("applications").update({ score }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/applications/${id}`);
  revalidatePath("/");
}
