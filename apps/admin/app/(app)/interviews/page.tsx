import Link from "next/link";
import { INTERVIEW_STATUSES, type InterviewStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor } from "../../../lib/i18n";
import { INTERVIEW_CLASS, interviewStatusLabel } from "../../../lib/labels";
import { PageHeader, formatDateTime, initials } from "../../../lib/ui";
import { setInterviewStatus } from "./actions";

export const dynamic = "force-dynamic";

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

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />
      <div className="card">
        <div className="table-wrap">
          <table className="cards-mobile">
            <thead>
              <tr>
                <th>{t.colCandidate}</th>
                <th>{t.colJob}</th>
                <th>{t.colWhen}</th>
                <th>{t.colPlace}</th>
                <th>{t.colStatus}</th>
                <th>{t.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td className="cell-main">
                    <div className="person">
                      <span className="avatar">{initials(i.application?.full_name ?? "?")}</span>
                      <div><b>{i.application?.full_name ?? "—"}</b></div>
                    </div>
                  </td>
                  <td data-label={t.colJob}>{i.application?.job?.title ?? "—"}</td>
                  <td data-label={t.colWhen}>{formatDateTime(i.scheduled_at, locale)}</td>
                  <td data-label={t.colPlace}>{i.location || "—"}</td>
                  <td data-label={t.colStatus}><span className={`badge ${INTERVIEW_CLASS[i.status]}`}>{interviewStatusLabel(locale, i.status)}</span></td>
                  <td className="cell-actions">
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Link className="btn btn-sm" href={`/applications/${i.application?.id}`}>{d.apps.viewFile}</Link>
                      {canEdit && INTERVIEW_STATUSES.filter((s) => s !== i.status).map((s) => (
                        <form key={s} action={setInterviewStatus}>
                          <input type="hidden" name="id" value={i.id} />
                          <input type="hidden" name="status" value={s} />
                          <button className="btn btn-sm" type="submit">{interviewStatusLabel(locale, s)}</button>
                        </form>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="empty">{t.empty}</div>}
      </div>
    </>
  );
}
