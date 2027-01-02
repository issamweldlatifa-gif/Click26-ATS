import Link from "next/link";
import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor, fill } from "../../../lib/i18n";
import { jobStatusLabel } from "../../../lib/labels";
import { JobActions } from "./JobActions";
import { deleteJob, setJobStatus } from "./actions";
import { PageHeader } from "../../../lib/ui";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.jobs;
  const { supabase, canEdit, role } = await requireStaff();
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, slug, location, employment_type, status, department:departments(name)")
    .order("created_at", { ascending: false });
  const { data: appRows } = await supabase.from("applications").select("job_id");
  const counts = new Map<string, number>();
  for (const r of appRows ?? []) counts.set(r.job_id, (counts.get(r.job_id) ?? 0) + 1);

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={canEdit ? <Link className="btn btn-primary" href="/jobs/new">{t.newJob}</Link> : undefined}
      />
      <section className="list-block">
        {(jobs ?? []).map((j) => {
          const dept = (j.department as unknown as { name: string } | null)?.name;
          const open = j.status === "published";
          return (
            <div key={j.id} className="person">
              <Link className="grow" href={`/jobs/${j.id}`}>
                <strong>{j.title}</strong>
                <br />
                <span className="m">{[dept ?? t.noDept, j.location, j.employment_type].filter(Boolean).join(" · ")}</span>
                <br />
                <span className={`tag ${open ? "g" : "a"}`}>{jobStatusLabel(locale, j.status)}</span>
              </Link>
              <div className="row">
                {canEdit && (
                  <JobActions
                    id={j.id}
                    published={open}
                    canDelete={role === "admin"}
                    appsCount={counts.get(j.id) ?? 0}
                    labels={{
                      publish: t.publishBtn,
                      unpublish: t.unpublishBtn,
                      deleteLabel: t.deleteJobBtn,
                      confirm: t.deleteJobConfirm,
                      hasApps: fill(t.hasApps, { n: counts.get(j.id) ?? 0 }),
                    }}
                    toggleAction={setJobStatus}
                    deleteAction={deleteJob}
                  />
                )}
                <Link className="btn btn-sm" href={`/jobs/${j.id}`}>{canEdit ? d.edit : d.view}</Link>
              </div>
            </div>
          );
        })}
        {(jobs ?? []).length === 0 && <p className="m">{t.empty}</p>}
      </section>
    </>
  );
}
