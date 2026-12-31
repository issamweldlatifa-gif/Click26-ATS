"use server";

import { revalidatePath } from "next/cache";
import { INTERVIEW_STATUSES, type InterviewStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";

export async function setInterviewStatus(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as InterviewStatus;
  if (!(INTERVIEW_STATUSES as readonly string[]).includes(status)) throw new Error("INVALID_STATUS");
  const { error } = await supabase.from("interviews").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/interviews");
  revalidatePath("/");
}
