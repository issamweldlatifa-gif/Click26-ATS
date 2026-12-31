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
import { formatDate, formatDateTime, initials, stars } from "../../../../lib/ui";
import { scheduleInterview, updateScore, updateStatus } from "./actions";
import { ContactActions } from "../../../../components/ContactActions";
import { PrintButton } from "../../../../components/PrintButton";
import { telHref, whatsappHref } from "../../../../lib/contact";

export const dynamic = "force-dynamic";

const BUILT_IN_ANSWERS = ["experience", "availableNow", "hasLicense", "residence"] as const;
const TABS = ["profile", "evaluation", "interview"] as const;
type Tab = (typeof TABS)[number];

export default async function ApplicationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const tab: Tab = (TABS as readonly string[]).includes(tabParam ?? "") ? (tabParam as Tab) : "profile";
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
  const summaryRows = BUILT_IN_ANSWERS.filter((k) => answers[k] !== undefined).map((k) => ({
    label: d.answers[k],
    value: answerLabel(locale, k, String(answers[k])),
  }));
  const screeningRows = questions
    .filter((q) => answers[q.id] !== undefined)
    .map((q) => ({ label: q.label, value: String(answers[q.id]) }));
  const upcoming = (interviews ?? []).find((i) => i.status === "scheduled" && new Date(i.scheduled_at) > new Date()) ?? null;
  const status = app.status as ApplicationStatus;
  const jobTitle = (app.job as { title?: string } | null)?.title ?? "";
  const base = `/applications/${id}`;

  return (
    <>
      <Link href="/applications" className="back">{d.backApps}</Link>

      <header className="cand-head">
        <div className="cand-id">
          <span className="avatar cand-avatar">{initials(app.full_name)}</span>
          <div className="cand-title">
            <h1>{app.full_name}</h1>
            <p>
              {jobTitle && <span>{jobTitle}</span>}
              {app.reference && <span className="ref ltr">{app.reference}</span>}
            </p>
          </div>
        </div>
        <div className="cand-tools">
          <span className={`badge status-pill ${STATUS_CLASS[status]}`}>{statusLabel(locale, status)}</span>
          <span className="no-mobile"><PrintButton label={d.actions.print} /></span>
        </div>
      </header>

      <nav className="tabs" aria-label={t.tabProfile}>
        <Link href={`${base}?tab=profile`} className="tab" aria-current={tab === "profile" ? "page" : undefined}>{t.tabProfile}</Link>
        <Link href={`${base}?tab=evaluation`} className="tab" aria-current={tab === "evaluation" ? "page" : undefined}>{t.tabEval}</Link>
        <Link href={`${base}?tab=interview`} className="tab" aria-current={tab === "interview" ? "page" : undefined}>{t.tabInterview}</Link>
      </nav>

      {tab === "profile" && (
        <div className="tab-panel two-col">
          <section className="card section">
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
              <div className="kv-row"><dt>E-mail</dt><dd className="ltr">{app.email ?? "—"}</dd></div>
            </dl>
            {app.cover_letter && (
              <>
                <h3>{t.coverLetter}</h3>
                <p className="pre">{app.cover_letter}</p>
              </>
            )}
          </section>

          <div className="stack">
            <section className="card section">
              <h2>{t.cv}</h2>
              {signed.data?.signedUrl ? (
                <a className="btn btn-primary btn-block" href={signed.data.signedUrl} target="_blank" rel="noreferrer">{t.openCv}</a>
              ) : (
                <p className="err">{t.cvError}</p>
              )}
            </section>

            <section className="card section">
              <h2>{t.experienceSummary}</h2>
              {summaryRows.length === 0 ? (
                <p className="muted">{t.noAnswers}</p>
              ) : (
                <dl className="kv">
                  {summaryRows.map((r) => (
                    <div key={r.label} className="kv-row"><dt>{r.label}</dt><dd>{r.value}</dd></div>
                  ))}
                </dl>
              )}
            </section>

            {screeningRows.length > 0 && (
              <section className="card section">
                <h2>{t.screening}</h2>
                <dl className="kv">
                  {screeningRows.map((r) => (
                    <div key={r.label} className="kv-row"><dt>{r.label}</dt><dd>{r.value}</dd></div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>
      )}

      {tab === "evaluation" && (
        <div className="tab-panel two-col">
          <div className="stack">
            <section className="card section">
              <h2>{t.rateTitle}</h2>
              {canEdit ? (
                <form action={updateScore} className="stack">
                  <input type="hidden" name="id" value={id} />
                  <fieldset className="rate-group">
                    <legend className="sr-only">{t.scoreLabel}</legend>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <label key={n} className="rate-opt">
                        <input type="radio" name="score" value={n} defaultChecked={app.score === n} />
                        <span aria-hidden="true">{stars(n).slice(0, n)}</span>
                        <span className="sr-only">{d.apps.outOf.replace("{n}", String(n))}</span>
                        <span className="rate-num" aria-hidden="true">{n}</span>
                      </label>
                    ))}
                  </fieldset>
                  <div className="form-actions">
                    <button className="btn btn-primary" type="submit">{t.saveScore}</button>
                  </div>
                </form>
              ) : (
                <p className="stars">{stars(app.score)}</p>
              )}
            </section>

            <section className="card section" id="status">
              <h2>{t.changeStatus}</h2>
              {canEdit ? (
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
                  <div className="form-actions">
                    <button className="btn btn-primary" type="submit">{t.saveStatus}</button>
                  </div>
                </form>
              ) : (
                <p className="muted">{t.viewOnly}</p>
              )}
            </section>
          </div>

          <section className="card section">
            <h2>{t.history}</h2>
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
        </div>
      )}

      {tab === "interview" && (
        <div className="tab-panel two-col">
          <div className="stack">
            <section className="card section">
              <h2>{t.upcomingTitle}</h2>
              {upcoming ? (
                <div className="next-interview">
                  <span className="when-chip">{formatDateTime(upcoming.scheduled_at, locale)}</span>
                  <b>{upcoming.location || t.noPlace}</b>
                  {upcoming.notes && <p className="muted">{upcoming.notes}</p>}
                </div>
              ) : (
                <p className="muted">{t.noUpcomingCard}</p>
              )}
            </section>

            {canEdit ? (
              <section className="card section">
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
                  <div className="form-actions">
                    <button className="btn btn-primary" type="submit">{t.saveAppt}</button>
                  </div>
                </form>
              </section>
            ) : (
              <section className="card section"><p className="muted">{t.viewOnly}</p></section>
            )}
          </div>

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
      )}

      {/* Mobile quick actions: call, WhatsApp, change status. Hidden on desktop by CSS. */}
      <nav className="quick-bar" aria-label={t.tabProfile}>
        {app.phone && (
          <a className="quick quick-call" href={telHref(app.phone)}>{t.quickCall}</a>
        )}
        {app.phone && (
          <a className="quick quick-wa" href={whatsappHref(app.phone)} target="_blank" rel="noreferrer">{t.quickWa}</a>
        )}
        {canEdit && (
          <Link className="quick quick-status" href={`${base}?tab=evaluation#status`}>{t.quickStatus}</Link>
        )}
      </nav>
    </>
  );
}
