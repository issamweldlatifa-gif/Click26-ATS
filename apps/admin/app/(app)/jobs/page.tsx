import Link from "next/link";
import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor } from "../../../lib/i18n";
import { jobStatusLabel } from "../../../lib/labels";
import { PageHeader } from "../../../lib/ui";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.jobs;
  const { supabase, canEdit } = await requireStaff();
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, slug, location, employment_type, status, department:departments(name)")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={canEdit ? <Link className="btn btn-primary" href="/jobs/new">{t.newJob}</Link> : undefined}
      />
      <div className="card">
        <div className="table-wrap">
          <table className="cards-mobile">
            <thead>
              <tr><th>{t.colJob}</th><th>{t.colDept}</th><th>{t.colPlace}</th><th>{t.colContract}</th><th>{t.colStatus}</th><th></th></tr>
            </thead>
            <tbody>
              {(jobs ?? []).map((j) => {
                const dept = (j.department as unknown as { name: string } | null)?.name;
                return (
                  <tr key={j.id}>
                    <td className="cell-main"><b>{j.title}</b><small className="muted ltr">/jobs/{j.slug}</small></td>
                    <td data-label={t.colDept}>{dept ?? t.noDept}</td>
                    <td data-label={t.colPlace}>{j.location}</td>
                    <td data-label={t.colContract}>{j.employment_type}</td>
                    <td data-label={t.colStatus}><span className={`badge ${j.status === "published" ? "hired" : "review"}`}>{jobStatusLabel(locale, j.status)}</span></td>
                    <td className="cell-actions"><Link className="btn btn-sm" href={`/jobs/${j.id}`}>{canEdit ? d.edit : d.view}</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {(jobs ?? []).length === 0 && <div className="empty">{t.empty}</div>}
      </div>
    </>
  );
}
