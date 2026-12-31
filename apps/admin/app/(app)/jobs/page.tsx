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
      <section className="list-block">
        {(jobs ?? []).map((j) => {
          const dept = (j.department as unknown as { name: string } | null)?.name;
          const open = j.status === "published";
          return (
            <Link key={j.id} className="person" href={`/jobs/${j.id}`}>
              <span className="grow">
                <strong>{j.title}</strong>
                <br />
                <span className="m">{[dept ?? t.noDept, j.location, j.employment_type].filter(Boolean).join(" · ")}</span>
                <br />
                <span className={`tag ${open ? "g" : "a"}`}>{jobStatusLabel(locale, j.status)}</span>
              </span>
              <span className="btn btn-sm">{canEdit ? d.edit : d.view}</span>
            </Link>
          );
        })}
        {(jobs ?? []).length === 0 && <p className="m">{t.empty}</p>}
      </section>
    </>
  );
}
