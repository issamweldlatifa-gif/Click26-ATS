import Link from "next/link";
import { requireStaff } from "../../../lib/session";
import { JOB_STATUS_LABELS } from "../../../lib/labels";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const { supabase, canEdit } = await requireStaff();
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, slug, location, employment_type, status, department:departments(name)")
    .order("created_at", { ascending: false });

  return (
    <>
      <header className="header">
        <div>
          <h1>الوظائف</h1>
          <p>إضافة وتعديل الوظائف ونشرها على الموقع</p>
        </div>
        {canEdit && <Link className="btn btn-primary" href="/jobs/new">+ وظيفة جديدة</Link>}
      </header>
      <div className="card">
        <div className="table-wrap">
        <table className="cards-mobile">
          <thead>
            <tr><th>الوظيفة</th><th>القسم</th><th>المكان</th><th>العقد</th><th>الحالة</th><th></th></tr>
          </thead>
          <tbody>
            {(jobs ?? []).map((j) => {
              const dept = (j.department as unknown as { name: string } | null)?.name;
              return (
                <tr key={j.id}>
                  <td className="cell-main"><b>{j.title}</b><small className="muted ltr">/jobs/{j.slug}</small></td>
                  <td data-label="القسم">{dept ?? "—"}</td>
                  <td data-label="المكان">{j.location}</td>
                  <td data-label="العقد">{j.employment_type}</td>
                  <td data-label="الحالة"><span className={`badge ${j.status === "published" ? "hired" : "review"}`}>{JOB_STATUS_LABELS[j.status] ?? j.status}</span></td>
                  <td className="cell-actions"><Link className="btn btn-sm" href={`/jobs/${j.id}`}>{canEdit ? "تعديل" : "عرض"}</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        {(jobs ?? []).length === 0 && <div className="empty">لا توجد وظائف بعد.</div>}
      </div>
    </>
  );
}
