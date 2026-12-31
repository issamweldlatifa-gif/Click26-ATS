"use client";

import { useState } from "react";
import { EMPLOYMENT_TYPES, JOB_STATUSES, QUESTION_TYPES, type FormQuestion, type QuestionType } from "@click26/shared";
import { saveJob } from "./actions";
import type { AdminDict, AdminLocale } from "../../../lib/i18n";

type Job = {
  id: string;
  title: string;
  slug: string;
  department_id: string | null;
  location: string;
  employment_type: string;
  status: string;
  description: string;
  requirements: string;
  form_schema: FormQuestion[];
};

export function JobEditor({
  job,
  departments,
  d,
  locale,
}: {
  job: Job | null;
  departments: { id: string; name: string }[];
  d: AdminDict;
  locale: AdminLocale;
}) {
  const t = d.jobs;
  const [questions, setQuestions] = useState<FormQuestion[]>(job?.form_schema ?? []);

  const update = (i: number, patch: Partial<FormQuestion>) =>
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));

  const add = () =>
    setQuestions((qs) => [
      ...qs,
      { id: `q_${Date.now().toString(36)}_${qs.length}`, label: "", type: "text", required: false },
    ]);

  const remove = (i: number) => setQuestions((qs) => qs.filter((_, idx) => idx !== i));

  return (
    <form action={saveJob} className="job-form" lang={locale}>
      {job && <input type="hidden" name="id" value={job.id} />}
      <input type="hidden" name="form_schema" value={JSON.stringify(questions)} />

      <section className="card pad">
        <h2>{t.infoSection}</h2>
        <div className="grid2">
          <label>{t.fTitle}
            <input name="title" required defaultValue={job?.title ?? ""} />
          </label>
          <label>{t.fSlug}
            <input name="slug" dir="ltr" defaultValue={job?.slug ?? ""} placeholder={t.slugHint} />
          </label>
          <label>{t.fDept}
            <select name="department_id" defaultValue={job?.department_id ?? ""}>
              <option value="">{t.noDept}</option>
              {departments.map((dep) => (
                <option key={dep.id} value={dep.id}>{dep.name}</option>
              ))}
            </select>
          </label>
          <label>{t.fLocation}
            <input name="location" required defaultValue={job?.location ?? "المنستير"} />
          </label>
          <label>{t.fContract}
            <select name="employment_type" defaultValue={job?.employment_type ?? "CDI"}>
              {EMPLOYMENT_TYPES.map((et) => (
                <option key={et} value={et}>{et}</option>
              ))}
            </select>
          </label>
          <label>{t.fStatus}
            <select name="status" defaultValue={job?.status ?? "draft"}>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>{d.jobStatuses[s]}</option>
              ))}
            </select>
          </label>
        </div>
        <label>{t.fDesc}
          <textarea name="description" rows={4} required defaultValue={job?.description ?? ""} />
        </label>
        <label>{t.fReq}
          <textarea name="requirements" rows={3} required defaultValue={job?.requirements ?? ""} />
        </label>
      </section>

      <section className="card pad">
        <h2>{t.formSection}</h2>
        <p className="muted">{t.formNote}</p>
        {questions.map((q, i) => (
          <div className="builder-row" key={q.id}>
            <input
              placeholder={t.qPlaceholder}
              aria-label={t.qPlaceholder}
              value={q.label}
              onChange={(e) => update(i, { label: e.target.value })}
            />
            <select aria-label={t.qPlaceholder} value={q.type} onChange={(e) => update(i, { type: e.target.value as QuestionType })}>
              {QUESTION_TYPES.map((qt) => (
                <option key={qt} value={qt}>{t.qTypes[qt]}</option>
              ))}
            </select>
            {(q.type === "radio" || q.type === "select") && (
              <input
                placeholder={t.optionsHint}
                aria-label={t.optionsHint}
                value={(q.options ?? []).join(", ")}
                onChange={(e) =>
                  update(i, { options: e.target.value.split(",").map((o) => o.trim()).filter(Boolean) })
                }
              />
            )}
            <label className="inline">
              <input type="checkbox" checked={q.required} onChange={(e) => update(i, { required: e.target.checked })} />
              {t.required}
            </label>
            <button type="button" className="btn btn-soft" onClick={() => remove(i)}>{t.remove}</button>
          </div>
        ))}
        <button type="button" className="btn" onClick={add}>{t.addQ}</button>
      </section>

      <div className="actions-bar">
        <button className="btn btn-primary" type="submit">{t.saveJob}</button>
      </div>
    </form>
  );
}
