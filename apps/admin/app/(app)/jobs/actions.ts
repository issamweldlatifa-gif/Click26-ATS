"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  EMPLOYMENT_TYPES,
  JOB_STATUSES,
  parseFormSchema,
  slugify,
  type EmploymentType,
  type JobStatus,
} from "@click26/shared";
import { requireStaff } from "../../../lib/session";

export async function saveJob(formData: FormData) {
  const { supabase, canEdit } = await requireStaff();
  if (!canEdit) throw new Error("FORBIDDEN");

  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const id = get("id");
  const title = get("title");
  const location = get("location");
  const description = get("description");
  const requirements = get("requirements");
  const employment_type = get("employment_type") as EmploymentType;
  const status = get("status") as JobStatus;

  if (!title || !location || !description || !requirements) throw new Error("REQUIRED_FIELDS");
  if (!(EMPLOYMENT_TYPES as readonly string[]).includes(employment_type)) throw new Error("INVALID_EMPLOYMENT_TYPE");
  if (!(JOB_STATUSES as readonly string[]).includes(status)) throw new Error("INVALID_STATUS");

  let form_schema: unknown = [];
  try {
    form_schema = parseFormSchema(JSON.parse(get("form_schema") || "[]"));
  } catch {
    throw new Error("INVALID_FORM_SCHEMA");
  }

  let published_at: string | null = null;
  if (status === "published") {
    const existing = id
      ? (await supabase.from("jobs").select("published_at").eq("id", id).maybeSingle()).data
      : null;
    published_at = existing?.published_at ?? new Date().toISOString();
  }

  const payload = {
    title,
    slug: get("slug") ? slugify(get("slug")) : slugify(title),
    department_id: get("department_id") || null,
    location,
    employment_type,
    status,
    description,
    requirements,
    form_schema,
    published_at,
  };

  const { error } = id
    ? await supabase.from("jobs").update(payload).eq("id", id)
    : await supabase.from("jobs").insert(payload);
  if (error) throw new Error(error.message);

  revalidatePath("/jobs");
  redirect("/jobs");
}
