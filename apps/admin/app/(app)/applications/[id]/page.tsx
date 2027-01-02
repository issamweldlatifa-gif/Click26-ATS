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
import { answerLabel, interviewStatusLabel, statusLabel } from "../../../../lib/labels";
import { formatDateTime, initials } from "../../../../lib/ui";
import { STAGE_OF, STAGE_TAG } from "../../../../lib/stages";
import { deleteApplication, scheduleInterview, updateEvaluation, updateStatus } from "./actions";
import { ContactActions } from "../../../../components/ContactActions";
import { DeleteCandidate } from "./DeleteCandidate";
import { telHref, whatsappHref } from "../../../../lib/contact";

export const dynamic = "force-dynamic";

const BUILT_IN_ANSWERS = ["experience", "availableNow", "hasLicense", "residence"] as const;
const TABS = ["form", "eval", "track"] as const;
type Tab = (typeof TABS)[number];

/** Evaluation grid keys, in display order. Each is rated 1–5 like the design model. */
const CRITERIA = ["experience", "communication", "motivation", "fit"] as const;

const ARROW = "M15 5l-7 7 7 7";
const PHONE = "M5 3h4l2 5-3 2c1.5 3 3 4.5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2";

function Ico({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default async function ApplicationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const tab: Tab = (TABS as readonly string[]).includes(tabParam ?? "") ? (tabParam as Tab) : "form";
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.detail;
  const k = d.kit;
  const { supabase, canEdit, role } = await requireStaff();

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
  const summaryRows = BUILT_IN_ANSWERS.filter((key) => answers[key] !== undefined).map((key) => ({
    label: d.answers[key],
    value: answerLabel(locale, key, String(answers[key])),
  }));
  const screeningRows = questions
    .filter((q) => answers[q.id] !== undefined)
    .map((q) => ({ label: q.label, value: String(answers[q.id]) }));
  const upcoming = (interviews ?? []).find((i) => i.status === "scheduled" && new Date(i.scheduled_at) > new Date()) ?? null;
  const status = app.status as ApplicationStatus;
  const jobTitle = (app.job as { title?: string } | null)?.title ?? "";
  const base = `/applications/${id}`;
  const stage = STAGE_OF[status];
  const phone = app.phone as string | null;

  return (
    <>
      <Link href="/applications" className="back-btn">
        <Ico d={ARROW} />
        <span>{d.backApps.replace("← ", "")}</span>
      </Link>

      <header className="cand-head">
        <span className="av cand-av">{initials(app.full_name)}</span>
        <div className="grow">
          <h1>{app.full_name}</h1>
          <div className="m">
            {jobTitle}
            {app.reference && <span className="ltr"> · {app.reference}</span>}
          </div>
        </div>
        <span className={`tag ${STAGE_TAG[stage]} status-pill`}>{k.st[stage]}</span>
      </header>

      <nav className="acts acts-four" aria-label={t.tabProfile}>
        {phone ? <a className="btn" href={telHref(phone)}><Ico d={PHONE} />{d.actions.call}</a> : <span className="btn disabled">{d.actions.call}</span>}
        {phone ? <a className="btn wa" href={whatsappHref(phone)} target="_blank" rel="noreferrer">{d.actions.whatsapp}</a> : <span className="btn disabled">{d.actions.whatsapp}</span>}
        <Link className="btn" href={`${base}?tab=track`}><Ico d="M4 5h16v12H9l-5 4z" />{k.write}</Link>
        <Link className="btn" href={`${base}?tab=eval`}><Ico d="M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z" />{k.evaluate}</Link>
      </nav>

      {canEdit ? (
        <form action={updateStatus} className="decision" id="status">
          <input type="hidden" name="id" value={id} />
          <label htmlFor="st">{k.decision}</label>
          <div className="row">
            <select id="st" name="status" defaultValue={status}>
              {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(locale, s)}</option>)}
            </select>
            <button className="btn" type="submit">{t.saveStatus}</button>
          </div>
        </form>
      ) : (
        <p className="m">{t.viewOnly}</p>
      )}

      <div className="tabs" role="tablist">
        <Link href={`${base}?tab=form`} className={tab === "form" ? "on" : ""} aria-current={tab === "form" ? "page" : undefined}>{k.tabForm}</Link>
        <Link href={`${base}?tab=eval`} className={tab === "eval" ? "on" : ""} aria-current={tab === "eval" ? "page" : undefined}>{t.tabEval}</Link>
        <Link href={`${base}?tab=track`} className={tab === "track" ? "on" : ""} aria-current={tab === "track" ? "page" : undefined}>{k.tabTrack}</Link>
      </div>

      {tab === "form" && (
        <div className="two">
          <section className="card">
            <h2>{t.tabProfile}</h2>
            <dl>
              <div><dt>{d.apps.colJob}</dt><dd>{jobTitle || "—"}</dd></div>
              <div><dt>{d.apps.colExp}</dt><dd>{typeof answers.experience === "string" ? answerLabel(locale, "experience", answers.experience) : "—"}</dd></div>
              <div><dt>{d.apps.colRegion}</dt><dd>{typeof answers.residence === "string" ? answers.residence : "—"}</dd></div>
              <div><dt>{t.phone}</dt><dd className="ltr">{phone ? <a href={telHref(phone)}>{phone}</a> : "—"}</dd></div>
              <div><dt>E-mail</dt><dd className="ltr">{app.email ?? "—"}</dd></div>
            </dl>
            {summaryRows.length > 0 && (
              <>
                <h3>{t.experienceSummary}</h3>
                <dl>
                  {summaryRows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}
                </dl>
              </>
            )}
            {screeningRows.length > 0 && (
              <>
                <h3>{t.screening}</h3>
                <dl>
                  {screeningRows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}
                </dl>
              </>
            )}
          </section>

          <div>
            <section className="card">
              <h2>{k.presentation}</h2>
              {app.cover_letter ? <p className="pre">{app.cover_letter}</p> : <p className="m">{k.noPresentation}</p>}
            </section>
            <section className="card">
              <h2>{t.cv}</h2>
              {signed.data?.signedUrl ? (
                <a className="btn pri btn-block" href={signed.data.signedUrl} target="_blank" rel="noreferrer">{t.openCv}</a>
              ) : (
                <p className="err">{t.cvError}</p>
              )}
            </section>
          </div>
        </div>
      )}

      {tab === "eval" && (
        <div className="two">
          <section className="card">
            <h2>{t.rateTitle} {app.score > 0 && <span className="tag">{app.score}/5</span>}</h2>
            <p className="m" style={{ marginTop: -8, marginBottom: 12 }}>{t.scoreLabel}</p>
            {(app.scores as Record<string, number> | null) &&
            (Object.keys(app.scores as Record<string, number>).length > 0 ? (
              t.criteria.map((label, i) => {
                const key = CRITERIA[i];
                const val = Number((app.scores as Record<string, number>)[key] ?? 0);
                return (
                  <div key={label} style={{ marginBottom: 16 }}>
                    <strong>{label}</strong>
                    {canEdit ? (
                      // Each criterion is its own form; hidden inputs carry the other
                      // criteria's current ratings so saving one never clears the rest.
                      <form action={updateEvaluation} className="scale-row">
                        <input type="hidden" name="id" value={id} />
                        {CRITERIA.filter((k) => k !== key).map((other) => (
                          <input key={other} type="hidden" name={other} value={Number((app.scores as Record<string, number> | null)?.[other] ?? 0)} />
                        ))}
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="submit"
                            name={key}
                            value={n}
                            className={val === n ? "on" : ""}
                            aria-label={`${label} — ${d.apps.outOf.replace("{n}", String(n))}`}
                            aria-pressed={val === n}
                          >
                            {n}
                          </button>
                        ))}
                      </form>
                    ) : (
                      <div className="scale" aria-label={`${label}: ${val}/5`}>
                        {Array.from({ length: 5 }, (_, n) => (
                          <span key={n} className={n < val ? "on" : ""} aria-hidden="true">★</span>
                        ))}
                        <span className="m" style={{ marginLeft: 8 }}>{val}/5</span>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="m">{t.noScores}</p>
            ))}
            {canEdit && (
              <label htmlFor="note" style={{ display: "block", marginTop: 16, fontWeight: 600 }}>{t.evalNote}</label>
            )}
            {canEdit ? (
              <form action={updateEvaluation} className="stack" style={{ marginTop: 8 }}>
                <input type="hidden" name="id" value={id} />
                {/* Hidden inputs carry the current ratings so submitting the note keeps them. */}
                {CRITERIA.map((key) => (
                  <input key={key} type="hidden" name={key} value={Number((app.scores as Record<string, number> | null)?.[key] ?? 0)} />
                ))}
                <textarea
                  name="note"
                  rows={3}
                  maxLength={1000}
                  placeholder={t.evalNote}
                  defaultValue={(app.note as string | null) ?? ""}
                />
                <div className="row">
                  <button className="btn pri" type="submit">{t.saveScore}</button>
                </div>
              </form>
            ) : (
              <p className="m" style={{ marginTop: 8 }}>{(app.note as string | null) || "—"}</p>
            )}
          </section>

          <section className="card">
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

      {tab === "track" && (
        <div className="two">
          <section className="card">
            <h2>{k.write}</h2>
            <ContactActions
              d={d}
              locale={locale}
              name={app.full_name}
              email={app.email}
              phone={phone}
              jobTitle={jobTitle}
              reference={app.reference}
              interviewDate={upcoming ? formatDateTime(upcoming.scheduled_at, locale) : undefined}
              interviewPlace={upcoming?.location || undefined}
            />
          </section>

          <div>
            <section className="card">
              <h2>{t.upcomingTitle}</h2>
              {upcoming ? (
                <div className="next-interview">
                  <span className="when-chip">{formatDateTime(upcoming.scheduled_at, locale)}</span>
                  <b>{upcoming.location || t.noPlace}</b>
                  {upcoming.notes && <p className="muted">{upcoming.notes}</p>}
                </div>
              ) : (
                <p className="m">{t.noUpcomingCard}</p>
              )}
            </section>

            {canEdit && (
              <section className="card">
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
                  <div className="row">
                    <button className="btn pri" type="submit">{t.saveAppt}</button>
                  </div>
                </form>
              </section>
            )}

            <section className="card">
              <h2>{t.interviews}</h2>
              {(interviews ?? []).length === 0 && <p className="m">{t.noInterviews}</p>}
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
      )}
      {role === "admin" && (
        <section className="card danger-zone">
          <h2>{t.deleteTitle}</h2>
          <p className="m">{t.deleteText}</p>
          <div className="row">
            <DeleteCandidate action={deleteApplication} id={id} buttonLabel={t.deleteButton} confirmText={t.deleteConfirm} />
          </div>
        </section>
      )}

    </>
  );
}
