import Link from "next/link";
import { INTERVIEW_STATUS_LABELS_AR, INTERVIEW_STATUSES, type InterviewStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";
import { PageHeader, formatDateTime, initials } from "../../../lib/ui";
import { setInterviewStatus } from "./actions";

export const dynamic = "force-dynamic";

const BADGE: Record<InterviewStatus, string> = { scheduled: "review", done: "hired", cancelled: "rejected" };

type Row = {
  id: string;
  scheduled_at: string;
  location: string | null;
  status: InterviewStatus;
  application: { id: string; full_name: string; job: { title: string } | null } | null;
};

export default async function InterviewsPage() {
  const { supabase, canEdit } = await requireStaff();
  const { data } = await supabase
    .from("interviews")
    .select("id, scheduled_at, location, status, application:applications(id, full_name, job:jobs(title))")
    .order("scheduled_at", { ascending: true })
    .limit(200);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHeader title="المقابلات المجدولة" subtitle="المواعيد القادمة والمقابلات السابقة" />
      <div className="card">
        <div className="table-wrap">
          <table className="cards-mobile">
            <thead>
              <tr>
                <th>المترشح</th>
                <th>الوظيفة</th>
                <th>التاريخ والوقت</th>
                <th>المكان</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td className="cell-main">
                    <div className="person">
                      <span className="avatar">{initials(i.application?.full_name ?? "؟")}</span>
                      <div><b>{i.application?.full_name ?? "—"}</b></div>
                    </div>
                  </td>
                  <td data-label="الوظيفة">{i.application?.job?.title ?? "—"}</td>
                  <td data-label="الموعد">{formatDateTime(i.scheduled_at)}</td>
                  <td data-label="المكان">{i.location || "—"}</td>
                  <td data-label="الحالة"><span className={`badge ${BADGE[i.status]}`}>{INTERVIEW_STATUS_LABELS_AR[i.status]}</span></td>
                  <td className="cell-actions">
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Link className="btn btn-sm" href={`/applications/${i.application?.id}`}>عرض الملف</Link>
                      {canEdit && INTERVIEW_STATUSES.filter((s) => s !== i.status).map((s) => (
                        <form key={s} action={setInterviewStatus}>
                          <input type="hidden" name="id" value={i.id} />
                          <input type="hidden" name="status" value={s} />
                          <button className="btn btn-sm" type="submit">{INTERVIEW_STATUS_LABELS_AR[s]}</button>
                        </form>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="empty">لا توجد مقابلات بعد. حدّد موعداً من صفحة أي مترشح.</div>}
      </div>
    </>
  );
}
