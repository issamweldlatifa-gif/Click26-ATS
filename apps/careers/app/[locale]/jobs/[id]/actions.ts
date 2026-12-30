"use server";

import { isAcceptableCv, isValidEmail, isValidPhone } from "@click26/shared";

export type ApplyState = {
  status: "idle" | "error" | "ok";
  errors?: Record<string, string>;
  reference?: string;
};

/**
 * Validates the application on the server.
 * Persistence to Supabase (submit_application RPC) is not wired yet, so this only returns a reference.
 */
export async function submitApplication(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const get = (key: string) => String(formData.get(key) ?? "").trim();
  const errors: Record<string, string> = {};

  if (!get("fullName")) errors.fullName = "required";
  if (!isValidPhone(get("phone"))) errors.phone = "phone";
  if (!get("residence")) errors.residence = "required";
  if (!isValidEmail(get("email"))) errors.email = "email";
  if (!get("experience")) errors.experience = "experience";
  if (!get("availableNow")) errors.availableNow = "required";
  if (!get("hasLicense")) errors.hasLicense = "required";
  if (get("summary").length < 20) errors.summary = "summary";

  const cv = formData.get("cv");
  if (!(cv instanceof File) || !isAcceptableCv(cv)) errors.cv = "cv";
  if (formData.get("consent") !== "on") errors.consent = "consent";

  if (Object.keys(errors).length > 0) return { status: "error", errors };

  const reference = `CL26-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  return { status: "ok", reference };
}
