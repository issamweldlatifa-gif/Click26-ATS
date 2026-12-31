import Link from "next/link";
import { notFound } from "next/navigation";
import {
  APPLICATION_STATUSES,
  parseFormSchema,
  type ApplicationStatus,
  type InterviewStatus,
} from "@click26/shared";
import { requireStaff } from "../../../../lib/session";
import { getAdminLocale } from "../../../../lib/locale";
import { dictFor } from "../../../../lib/i18n";
import { STATUS_CLASS, answerLabel, interviewStatusLabel, statusLabel } from "../../../../lib/labels";
import { PageHeader, formatDate, formatDateTime, initials, stars } from "../../../../lib/ui";
import { scheduleInterview, updateScore, updateStatus } from "./actions";
import { ContactActions } from "../../../../components/ContactActions";
import { PrintButton } from "../../../../components/PrintButton";
import { telHref } from "../../../../lib/contact";

export const dynamic = "force-dynamic";

const BUILT_IN_ANSWERS = ["experience", "availableNow", "hasLicense", "residence"] as const;

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.detail;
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
    ...BUILT_IN_ANSWERS.filter((k) => answers[k] !== undefined).map((k) => ({
      label: d.answers[k],
      value: answerLabel(locale, k, String(answers[k])),
    })),
    ...questions
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ label: q.label, value: String(answers[q.id]) })),
  ];
  const upcoming = (interviews ?? []).find((i) => i.status === "scheduled" && new Date(i.scheduled_at) > new Date()) ?? null;
  const status = app.status as ApplicationStatus;
  const jobTitle = (app.job as { title?: string } | null)?.title ?? "";

  return (
    <>
      <Link href="/applications" className="back">{d.backApps}</Link>
      <PageHeader
        title={app.full_name}
        subtitle={`${app.reference ?? ""} · ${jobTitle} · ${formatDate(app.created_at, locale)}`}
        actions={
          <>
            <span className={`badge ${STATUS_CLASS[status]}`}>{statusLabel(locale, status)}</span>
            <PrintButton label={d.actions.print} />
          </>
        }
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
          <ContactActions
            d={d}
            locale={locale}
            name={app.full_name}
            email={app.email}
            phone={app.phone}
            jobTitle={jobTitle}
            reference={app.reference}
            interviewDate={upcoming ? formatDateTime(upcoming.scheduled_at, locale) : undefined}
            interviewPlace={upcoming?.location || undefined}
          />
          <dl className="kv">
            <div className="kv-row"><dt>{t.phone}</dt><dd className="ltr">{app.phone ? <a href={telHref(app.phone)}>{app.phone}</a> : "—"}</dd></div>
            <div className="kv-row"><dt>{t.rating}</dt><dd><span className="stars">{stars(app.score)}</span> {fillOutOf(d.apps.outOf, app.score)}</dd></div>
          </dl>

          <h3>{t.answers}</h3>
          {answerRows.length === 0 && <p className="muted">{t.noAnswers}</p>}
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
              <h3>{t.coverLetter}</h3>
              <p className="pre">{app.cover_letter}</p>
            </>
          )}

          <h3>{t.cv}</h3>
          {signed.data?.signedUrl ? (
            <a className="btn btn-primary" href={signed.data.signedUrl} target="_blank" rel="noreferrer">{t.openCv}</a>
          ) : (
            <p className="err">{t.cvError}</p>
          )}

          <h3>{t.history}</h3>
          <ul className="timeline">
            {(history ?? []).map((h, i) => (
              <li key={i}>
                <b>{h.from_status ? `${statusLabel(locale, h.from_status)} → ` : ""}{statusLabel(locale, h.to_status)}</b>
                <small className="muted">{formatDateTime(h.created_at, locale)}</small>
                {h.comment && <p>{h.comment}</p>}
              </li>
            ))}
            {(history ?? []).length === 0 && <li className="muted">{t.noHistory}</li>}
          </ul>
        </section>

        <div className="stack">
          {canEdit ? (
            <>
              <section className="card section">
                <h2>{t.changeStatus}</h2>
                <form action={updateStatus} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <label>{t.newStatus}
                    <select name="status" defaultValue={status}>
                      {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(locale, s)}</option>)}
                    </select>
                  </label>
                  <label>{t.note}
                    <textarea name="comment" rows={2} maxLength={500} />
                  </label>
                  <button className="btn btn-primary" type="submit">{t.saveStatus}</button>
                </form>
              </section>

              <section className="card section">
                <h2>{t.scoreTitle}</h2>
                <form action={updateScore} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <label>{t.scoreLabel}
                    <select name="score" defaultValue={String(app.score)}>
                      {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{fillOutOf(d.apps.outOf, n)}</option>)}
                    </select>
                  </label>
                  <button className="btn" type="submit">{t.saveScore}</button>
                </form>
              </section>

              <section className="card section" id="interview">
                <h2>{t.scheduleTitle}</h2>
                <form action={scheduleInterview} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <label>{t.when}
                    <input type="datetime-local" name="scheduled_at" required dir="ltr" />
                  </label>
                  <label>{t.place}
                    <input name="location" maxLength={200} placeholder={t.placeHint} />
                  </label>
                  <label>{t.teamNotes}
                    <textarea name="notes" rows={2} maxLength={1000} />
                  </label>
                  <button className="btn btn-primary" type="submit">{t.saveAppt}</button>
                </form>
              </section>
            </>
          ) : (
            <section className="card section">
              <p className="muted">{t.viewOnly}</p>
            </section>
          )}

          <section className="card section">
            <h2>{t.interviews}</h2>
            {(interviews ?? []).length === 0 && <p className="muted">{t.noInterviews}</p>}
            <ul className="timeline">
              {(interviews ?? []).map((i) => (
                <li key={i.id}>
                  <b>{formatDateTime(i.scheduled_at, locale)}</b>
                  <small className="muted">{interviewStatusLabel(locale, i.status as InterviewStatus)} · {i.location || t.noPlace}</small>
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

function fillOutOf(template: string, n: number) {
  return template.replace("{n}", String(n));
}
