import { notFound } from "next/navigation";
import { parseFormSchema } from "@click26/shared";
import { requireStaff } from "../../../../lib/session";
import { JobEditor } from "../JobEditor";

export const dynamic = "force-dynamic";

export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, canEdit } = await requireStaff();
  const [{ data: job }, { data: departments }] = await Promise.all([
    supabase.from("jobs").select("*").eq("id", id).maybeSingle(),
    supabase.from("departments").select("id, name").order("name"),
  ]);
  if (!job) notFound();

  return (
    <>
      <header className="header"><div><h1>تعديل: {job.title}</h1></div></header>
      {canEdit ? (
        <JobEditor
          job={{ ...job, form_schema: parseFormSchema(job.form_schema) }}
          departments={departments ?? []}
        />
      ) : (
        <p className="err">وضع العرض فقط.</p>
      )}
    </>
  );
}
