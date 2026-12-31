import { requireStaff } from "../../../../lib/session";
import { getAdminLocale } from "../../../../lib/locale";
import { dictFor } from "../../../../lib/i18n";
import { PageHeader } from "../../../../lib/ui";
import { JobEditor } from "../JobEditor";

export const dynamic = "force-dynamic";

export default async function NewJob() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const { supabase, canEdit } = await requireStaff();
  const { data: departments } = await supabase.from("departments").select("id, name").order("name");
  return (
    <>
      <PageHeader title={d.jobs.newTitle} />
      {canEdit ? (
        <JobEditor job={null} departments={departments ?? []} d={d} locale={locale} />
      ) : (
        <p className="err">{d.jobs.noAddRole}</p>
      )}
    </>
  );
}
