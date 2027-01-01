import Link from "next/link";
import { INTERVIEW_STATUSES, type InterviewStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor } from "../../../lib/i18n";
import { interviewStatusLabel } from "../../../lib/labels";
import { PageHeader, formatDate, formatDateTime, initials } from "../../../lib/ui";
import { setInterviewStatus } from "./actions";

export const dynamic = "force-dynamic";

const INTERVIEW_TAG: Record<InterviewStatus, string> = { scheduled: "a", done: "g", cancelled: "r" };

type Row = {
  id: string;
  scheduled_at: string;
  location: string | null;
  status: InterviewStatus;
  application: { id: string; full_name: string; job: { title: string } | null } | null;
};

export default async function InterviewsPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.interviews;
  const { supabase, canEdit } = await requireStaff();
  const { data } = await supabase
    .from("interviews")
    .select("id, scheduled_at, location, status, application:applications(id, full_name, job:jobs(title))")
    .order("scheduled_at", { ascending: true })
    .limit(200);
  const rows = (data ?? []) as unknown as Row[];

  // Regroupés par jour, comme l'agenda du modèle.
  const groups: { day: string; items: Row[] }[] = [];
  for (const r of rows) {
    const day = formatDate(r.scheduled_at, locale);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(r);
    else groups.push({ day, items: [r] });
  }

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />
      <section className="card">
        {groups.map((g, gi) => (
          <div key={g.day}>
            <h2 className="sec" style={gi === 0 ? { marginTop: 0 } : undefined}>{g.day}</h2>
            {g.items.map((i) => (
              <div key={i.id} className="person person-static">
                <span className="av">{initials(i.application?.full_name ?? "?")}</span>
                <span className="grow">
                  <strong>{i.application?.full_name ?? "—"}</strong>
                  <br />
                  <span className="m">{formatDateTime(i.scheduled_at, locale)} · {i.application?.job?.title ?? "—"} · {i.location || "—"}</span>
                  <br />
                  <span className={`tag ${INTERVIEW_TAG[i.status] ?? ""}`}>{interviewStatusLabel(locale, i.status)}</span>
                </span>
                <span className="row-actions">
                  <Link className="btn btn-sm" href={`/applications/${i.application?.id}?tab=track`}>{d.apps.viewFile}</Link>
                  {canEdit && INTERVIEW_STATUSES.filter((s) => s !== i.status).map((s) => (
                    <form key={s} action={setInterviewStatus}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="status" value={s} />
                      <button className="btn btn-sm" type="submit">{interviewStatusLabel(locale, s)}</button>
                    </form>
                  ))}
                </span>
              </div>
            ))}
          </div>
        ))}
        {rows.length === 0 && <p className="m">{t.empty}</p>}
      </section>
    </>
  );
}
