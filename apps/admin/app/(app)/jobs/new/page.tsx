import { requireStaff } from "../../../../lib/session";
import { JobEditor } from "../JobEditor";

export const dynamic = "force-dynamic";

export default async function NewJob() {
  const { supabase, canEdit } = await requireStaff();
  const { data: departments } = await supabase.from("departments").select("id, name").order("name");
  return (
    <>
      <header className="header"><div><h1>وظيفة جديدة</h1></div></header>
      {canEdit ? (
        <JobEditor job={null} departments={departments ?? []} />
      ) : (
        <p className="err">دورك لا يسمح بإضافة وظائف.</p>
      )}
    </>
  );
}
