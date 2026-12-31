import Link from "next/link";
import { notFound } from "next/navigation";
import {
  APPLICATION_STATUSES,
  INTERVIEW_STATUS_LABELS_AR,
  parseFormSchema,
  STATUS_LABELS_AR,
  type ApplicationStatus,
  type InterviewStatus,
} from "@click26/shared";
import { requireStaff } from "../../../../lib/session";
import { ANSWER_LABELS, STATUS_CLASS, answerLabel } from "../../../../lib/labels";
import { PageHeader, formatDate, formatDateTime, initials, stars } from "../../../../lib/ui";
import { scheduleInterview, updateScore, updateStatus } from "./actions";

export const dynamic = "force-dynamic";

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, canEdit } = await requireStaff();

  const { data: app } = await supabase
    .from("applications")
    .select("*, job:jobs(id, title, location, form_schema)")
    .eq("id", id)
    .maybeSingle();
  if (!app) notFound();

  const [{ data: history }, { data: interviews }, signed] = await Promise.all([
    supabase.from("status_history").select("from_status, to_status, comment, created_at").eq("application_id", id).order("created_at", { ascending: false }),
    supabase.from("interviews").select("id, scheduled_at, location, notes, status").eq("application_id", id).order("scheduled_at", { ascending: false }),
    supabase.storage.from("cvs").createSignedUrl(app.cv_path as string, 300),
  ]);

  const questions = parseFormSchema((app.job as { form_schema?: unknown })?.form_schema);
  const answers = (app.answers ?? {}) as Record<string, unknown>;
  const answerRows = [
    ...Object.entries(ANSWER_LABELS)
      .filter(([k]) => answers[k] !== undefined)
      .map(([k, label]) => ({ label, value: answerLabel(k, String(answers[k])) })),
    ...questions
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ label: q.label, value: answerLabel(q.id, String(answers[q.id])) })),
  ];
  const status = app.status as ApplicationStatus;

  return (
    <>
      <Link href="/applications" className="back">← العودة إلى الطلبات</Link>
      <PageHeader
        title={app.full_name}
        subtitle={`${app.reference ?? ""} · ${(app.job as { title?: string })?.title ?? ""} · ${formatDate(app.created_at)}`}
        actions={<span className={`badge ${STATUS_CLASS[status]}`}>{STATUS_LABELS_AR[status]}</span>}
      />

      <div className="two-col">
        <section className="card section">
          <div className="person">
            <span className="avatar">{initials(app.full_name)}</span>
            <div>
              <b>{app.full_name}</b>
              <small className="muted ltr">{app.email}</small>
            </div>
          </div>
          <dl className="kv">
            <div className="kv-row"><dt>الهاتف</dt><dd className="ltr">{app.phone || "—"}</dd></div>
            <div className="kv-row"><dt>التقييم</dt><dd><span className="stars">{stars(app.score)}</span> {app.score} من 5</dd></div>
          </dl>

          <h3>الإجابات</h3>
          {answerRows.length === 0 && <p className="muted">لا توجد إجابات إضافية.</p>}
          <dl className="kv">
            {answerRows.map((r) => (
              <div key={r.label} className="kv-row">
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>

          {app.cover_letter && (
            <>
              <h3>نبذة المترشح</h3>
              <p className="pre">{app.cover_letter}</p>
            </>
          )}

          <h3>السيرة الذاتية</h3>
          {signed.data?.signedUrl ? (
            <a className="btn btn-primary" href={signed.data.signedUrl} target="_blank" rel="noreferrer">فتح السيرة الذاتية (PDF)</a>
          ) : (
            <p className="err">تعذّر فتح الملف</p>
          )}

          <h3>سجل الحالات</h3>
          <ul className="timeline">
            {(history ?? []).map((h, i) => (
              <li key={i}>
                <b>{h.from_status ? `${STATUS_LABELS_AR[h.from_status as ApplicationStatus] ?? h.from_status} ← ` : ""}{STATUS_LABELS_AR[h.to_status as ApplicationStatus] ?? h.to_status}</b>
                <small className="muted">{formatDateTime(h.created_at)}</small>
                {h.comment && <p>{h.comment}</p>}
              </li>
            ))}
            {(history ?? []).length === 0 && <li className="muted">لا يوجد سجل بعد.</li>}
          </ul>
        </section>

        <div className="stack">
          {canEdit ? (
            <>
              <section className="card section">
                <h2>تغيير الحالة</h2>
                <form action={updateStatus} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <label>الحالة الجديدة
                    <select name="status" defaultValue={status}>
                      {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS_AR[s]}</option>)}
                    </select>
                  </label>
                  <label>ملاحظة (اختياري)
                    <textarea name="comment" rows={2} maxLength={500} />
                  </label>
                  <button className="btn btn-primary" type="submit">حفظ الحالة</button>
                </form>
              </section>

              <section className="card section">
                <h2>التقييم</h2>
                <form action={updateScore} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <label>التقييم من 5
                    <select name="score" defaultValue={String(app.score)}>
                      {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} من 5</option>)}
                    </select>
                  </label>
                  <button className="btn" type="submit">حفظ التقييم</button>
                </form>
              </section>

              <section className="card section" id="interview">
                <h2>تحديد موعد مقابلة</h2>
                <form action={scheduleInterview} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <label>التاريخ والوقت (توقيت تونس)
                    <input type="datetime-local" name="scheduled_at" required dir="ltr" />
                  </label>
                  <label>المكان
                    <input name="location" maxLength={200} placeholder="مثال: مقر الشركة، المنستير" />
                  </label>
                  <label>ملاحظات للفريق
                    <textarea name="notes" rows={2} maxLength={1000} />
                  </label>
                  <button className="btn btn-primary" type="submit">حفظ الموعد</button>
                </form>
              </section>
            </>
          ) : (
            <section className="card section">
              <p className="muted">وضع العرض فقط: دورك لا يسمح بتعديل الطلبات.</p>
            </section>
          )}

          <section className="card section">
            <h2>المقابلات</h2>
            {(interviews ?? []).length === 0 && <p className="muted">لا توجد مقابلات لهذا المترشح.</p>}
            <ul className="timeline">
              {(interviews ?? []).map((i) => (
                <li key={i.id}>
                  <b>{formatDateTime(i.scheduled_at)}</b>
                  <small className="muted">{INTERVIEW_STATUS_LABELS_AR[i.status as InterviewStatus]} · {i.location || "بدون مكان"}</small>
                  {i.notes && <p>{i.notes}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
