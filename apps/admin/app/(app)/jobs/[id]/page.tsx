import { notFound } from "next/navigation";
import { parseFormSchema } from "@click26/shared";
import { requireStaff } from "../../../../lib/session";
import { getAdminLocale } from "../../../../lib/locale";
import { dictFor, fill } from "../../../../lib/i18n";
import { PageHeader } from "../../../../lib/ui";
import { JobEditor } from "../JobEditor";

export const dynamic = "force-dynamic";

export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const { supabase, canEdit } = await requireStaff();
  const [{ data: job }, { data: departments }] = await Promise.all([
    supabase.from("jobs").select("*").eq("id", id).maybeSingle(),
    supabase.from("departments").select("id, name").order("name"),
  ]);
  if (!job) notFound();

  return (
    <>
      <PageHeader title={fill(d.jobs.editTitle, { title: job.title })} />
      {canEdit ? (
        <JobEditor
          job={{ ...job, form_schema: parseFormSchema(job.form_schema) }}
          departments={departments ?? []}
          d={d}
          locale={locale}
        />
      ) : (
        <p className="err">{d.jobs.readOnly}</p>
      )}
    </>
  );
}
