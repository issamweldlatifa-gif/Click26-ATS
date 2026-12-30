import Link from "next/link";
import { notFound } from "next/navigation";
import { APPLICATION_STATUSES, parseFormSchema, STATUS_LABELS_AR, type ApplicationStatus } from "@click26/shared";
import { requireStaff } from "../../../../lib/session";
import { ANSWER_LABELS, STATUS_CLASS } from "../../../../lib/labels";
import { updateScore, updateStatus } from "./actions";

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

  const [{ data: history }, signed] = await Promise.all([
    supabase.from("status_history").select("from_status, to_status, comment, created_at").eq("application_id", id).order("created_at", { ascending: false }),
    supabase.storage.from("cvs").createSignedUrl(app.cv_path as string, 300),
  ]);

  const questions = parseFormSchema((app.job as { form_schema?: unknown })?.form_schema);
  const answers = (app.answers ?? {}) as Record<string, unknown>;
  const answerRows = [
    ...Object.entries(ANSWER_LABELS)
      .filter(([k]) => answers[k] !== undefined)
      .map(([k, label]) => ({ label, value: String(answers[k]) })),
    ...questions
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ label: q.label, value: String(answers[q.id]) })),
  ];

  return (
    <>
      <Link href="/" className="back">← العودة إلى الطلبات</Link>
      <header className="header">
        <div>
          <h1>{app.full_name}</h1>
          <p>
            <span className="ref">{app.reference}</span> · {(app.job as { title?: string })?.title} · {new Date(app.created_at).toLocaleDateString("ar-TN")}
          </p>
        </div>
        <span className={`badge ${STATUS_CLASS[app.status as ApplicationStatus]}`}>
          {STATUS_LABELS_AR[app.status as ApplicationStatus]}
        </span>
      </header>

      <div className="two-col">
        <section className="card pad">
          <h2>المعلومات</h2>
          <dl className="kv">
            <dt>البريد</dt><dd className="ltr">{app.email}</dd>
            <dt>الهاتف</dt><dd className="ltr">{app.phone || "—"}</dd>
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
            <a className="btn btn-primary" href={signed.data.signedUrl} target="_blank" rel="noreferrer">فتح الـ CV (PDF)</a>
          ) : (
            <p className="err">تعذّر فتح الملف</p>
          )}
        </section>

        <section className="card pad">
          <h2>الحالة والتقييم</h2>
          {canEdit ? (
            <>
              <form action={updateStatus} className="stack">
                <input type="hidden" name="id" value={id} />
                <label>الحالة الجديدة
                  <select name="status" defaultValue={app.status}>
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS_AR[s]}</option>
                    ))}
                  </select>
                </label>
                <label>ملاحظة (اختياري)
                  <textarea name="comment" rows={2} />
                </label>
                <button className="btn btn-primary" type="submit">حفظ الحالة</button>
              </form>
              <form action={updateScore} className="stack">
                <input type="hidden" name="id" value={id} />
                <label>التقييم
                  <select name="score" defaultValue={String(app.score)}>
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n} / 5</option>
                    ))}
                  </select>
                </label>
                <button className="btn" type="submit">حفظ التقييم</button>
              </form>
            </>
          ) : (
            <p className="muted">وضع العرض فقط: دورك لا يسمح بتعديل الطلبات.</p>
          )}

          <h3>سجل الحالات</h3>
          <ul className="timeline">
            {(history ?? []).map((h, i) => (
              <li key={i}>
                <b>{h.from_status ? `${STATUS_LABELS_AR[h.from_status as ApplicationStatus] ?? h.from_status} ← ` : ""}{STATUS_LABELS_AR[h.to_status as ApplicationStatus] ?? h.to_status}</b>
                <small className="muted">{new Date(h.created_at).toLocaleString("ar-TN")}</small>
                {h.comment && <p>{h.comment}</p>}
              </li>
            ))}
            {(history ?? []).length === 0 && <li className="muted">لا يوجد سجل بعد.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
