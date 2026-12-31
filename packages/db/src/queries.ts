import type { SupabaseClient } from "@supabase/supabase-js";
import type { FormQuestion } from "@click26/shared";
import { parseFormSchema } from "@click26/shared";

export type PublicJob = {
  id: string;
  title: string;
  slug: string;
  location: string;
  employment_type: string;
  description: string;
  requirements: string;
  form_schema: FormQuestion[];
  department_id: string | null;
  department_name: string | null;
};

type JobRow = Omit<PublicJob, "form_schema" | "department_name"> & {
  form_schema: unknown;
  department: { name: string } | { name: string }[] | null;
};

const JOB_COLUMNS =
  "id, title, slug, location, employment_type, description, requirements, form_schema, department_id, department:departments(name)";

function toPublicJob(row: JobRow): PublicJob {
  const dept = Array.isArray(row.department) ? row.department[0] : row.department;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    location: row.location,
    employment_type: row.employment_type,
    description: row.description,
    requirements: row.requirements,
    form_schema: parseFormSchema(row.form_schema),
    department_id: row.department_id,
    department_name: dept?.name ?? null,
  };
}

/** Published jobs for the public careers site. RLS already hides drafts. */
export async function listPublishedJobs(client: SupabaseClient): Promise<PublicJob[]> {
  const { data, error } = await client
    .from("jobs")
    .select(JOB_COLUMNS)
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as JobRow[]).map(toPublicJob);
}

export async function getPublishedJobBySlug(client: SupabaseClient, slug: string): Promise<PublicJob | null> {
  const { data, error } = await client
    .from("jobs")
    .select(JOB_COLUMNS)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? toPublicJob(data as unknown as JobRow) : null;
}

export type HeroSettings = { title?: string; subtitle?: string; title_fr?: string; subtitle_fr?: string; image_url?: string };

export async function getHeroSettings(client: SupabaseClient): Promise<HeroSettings> {
  const { data, error } = await client.from("site_settings").select("value").eq("key", "hero").maybeSingle();
  if (error) throw error;
  return (data?.value as HeroSettings) ?? {};
}
