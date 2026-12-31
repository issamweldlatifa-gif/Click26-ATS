"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "../../../../lib/session";

const TUNIS_OFFSET = "+01:00"; // Tunisia does not use daylight saving time.

export async function updateStatus(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 500);
  const { error } = await supabase.rpc("update_application_status", {
    p_application_id: id,
    p_to: status,
    p_comment: comment || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/applications/${id}`);
  revalidatePath("/applications");
  revalidatePath("/");
}

export async function updateScore(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  const score = Math.min(5, Math.max(0, Math.round(Number(formData.get("score") ?? 0))));
  const { error } = await supabase.from("applications").update({ score }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/applications/${id}`);
  revalidatePath("/applications");
}

export async function scheduleInterview(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  const when = String(formData.get("scheduled_at") ?? "").trim(); // "YYYY-MM-DDTHH:mm"
  const location = String(formData.get("location") ?? "").trim().slice(0, 200);
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 1000);

  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(when)) throw new Error("INVALID_DATE");
  const date = new Date(`${when}:00${TUNIS_OFFSET}`);
  if (Number.isNaN(date.getTime())) throw new Error("INVALID_DATE");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { error } = await supabase.from("interviews").insert({
    application_id: id,
    scheduled_at: date.toISOString(),
    location: location || null,
    notes: notes || null,
    created_by: user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/applications/${id}`);
  revalidatePath("/interviews");
  revalidatePath("/");
  redirect(`/applications/${id}`);
}
