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

const CRITERIA = ["experience", "communication", "motivation", "fit"] as const;
type CriteriaKey = (typeof CRITERIA)[number];

/**
 * Save the four-criteria evaluation grid and the internal note.
 * The overall `score` is the average of the rated criteria, rounded to one decimal
 * like the design model's average; an empty grid keeps the score at 0.
 */
export async function updateEvaluation(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");

  const scores: Record<CriteriaKey, number> = { experience: 0, communication: 0, motivation: 0, fit: 0 };
  for (const key of CRITERIA) {
    const raw = Number(formData.get(key));
    scores[key] = Number.isInteger(raw) && raw >= 1 && raw <= 5 ? raw : 0;
  }
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000) || null;

  const rated = CRITERIA.filter((k) => scores[k] > 0);
  const avg = rated.length ? Math.round((rated.reduce((s, k) => s + scores[k], 0) / rated.length) * 10) / 10 : 0;

  const { error } = await supabase
    .from("applications")
    .update({ scores: scores as unknown as Record<string, number>, note, score: avg })
    .eq("id", id);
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

/**
 * Permanently delete a candidate (admins only — the RLS DELETE policy is is_admin()).
 * Interviews, status history and notes cascade; the CV file is removed best-effort.
 */
export async function deleteApplication(formData: FormData) {
  const { supabase, role } = await requireStaff();
  if (role !== "admin") throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error("INVALID_ID");

  const { data: app } = await supabase.from("applications").select("cv_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw new Error(error.message);

  const cvPath = (app as { cv_path?: string | null } | null)?.cv_path;
  if (cvPath) {
    const removed = await supabase.storage.from("cvs").remove([cvPath]);
    if (removed.error) console.error("CV cleanup failed:", removed.error.message);
  }

  revalidatePath("/applications");
  revalidatePath("/");
  redirect("/applications");
}
