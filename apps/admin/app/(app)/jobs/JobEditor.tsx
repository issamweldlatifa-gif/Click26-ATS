"use client";

import { useState } from "react";
import { EMPLOYMENT_TYPES, JOB_STATUSES, QUESTION_TYPES, type FormQuestion, type QuestionType } from "@click26/shared";
import { saveJob } from "./actions";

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

const TYPE_LABELS: Record<QuestionType, string> = {
  text: "نص قصير",
  textarea: "نص طويل",
  radio: "اختيار واحد (أزرار)",
  select: "قائمة منسدلة",
};

const JOB_STATUS_LABELS: Record<string, string> = { draft: "مسودة", published: "منشورة", closed: "مغلقة" };

export function JobEditor({
  job,
  departments,
}: {
  job: Job | null;
  departments: { id: string; name: string }[];
}) {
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
    <form action={saveJob} className="job-form">
      {job && <input type="hidden" name="id" value={job.id} />}
      <input type="hidden" name="form_schema" value={JSON.stringify(questions)} />

      <section className="card pad">
        <h2>معلومات الوظيفة</h2>
        <div className="grid2">
          <label>العنوان *
            <input name="title" required defaultValue={job?.title ?? ""} />
          </label>
          <label>الرابط (slug)
            <input name="slug" dir="ltr" defaultValue={job?.slug ?? ""} placeholder="يُنشأ تلقائياً إن تُرك فارغاً" />
          </label>
          <label>القسم
            <select name="department_id" defaultValue={job?.department_id ?? ""}>
              <option value="">بدون قسم</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </label>
          <label>المكان *
            <input name="location" required defaultValue={job?.location ?? "المنستير"} />
          </label>
          <label>نوع العقد *
            <select name="employment_type" defaultValue={job?.employment_type ?? "CDI"}>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>الحالة *
            <select name="status" defaultValue={job?.status ?? "draft"}>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>{JOB_STATUS_LABELS[s]}</option>
              ))}
            </select>
          </label>
        </div>
        <label>الوصف *
          <textarea name="description" rows={4} required defaultValue={job?.description ?? ""} />
        </label>
        <label>المتطلبات *
          <textarea name="requirements" rows={3} required defaultValue={job?.requirements ?? ""} />
        </label>
      </section>

      <section className="card pad">
        <h2>أسئلة الاستمارة الخاصة بالوظيفة</h2>
        <p className="muted">تظهر هذه الأسئلة للمترشح بعد الأسئلة الأساسية.</p>
        {questions.map((q, i) => (
          <div className="builder-row" key={q.id}>
            <input
              placeholder="نص السؤال"
              value={q.label}
              onChange={(e) => update(i, { label: e.target.value })}
            />
            <select value={q.type} onChange={(e) => update(i, { type: e.target.value as QuestionType })}>
              {QUESTION_TYPES.map((t) => (
                <option key={t} value={t}>{TYPE_LABELS[t]}</option>
              ))}
            </select>
            {(q.type === "radio" || q.type === "select") && (
              <input
                placeholder="الخيارات مفصولة بفاصلة"
                value={(q.options ?? []).join(", ")}
                onChange={(e) =>
                  update(i, { options: e.target.value.split(",").map((o) => o.trim()).filter(Boolean) })
                }
              />
            )}
            <label className="inline">
              <input type="checkbox" checked={q.required} onChange={(e) => update(i, { required: e.target.checked })} />
              إجباري
            </label>
            <button type="button" className="btn btn-soft" onClick={() => remove(i)}>حذف</button>
          </div>
        ))}
        <button type="button" className="btn" onClick={add}>+ إضافة سؤال</button>
      </section>

      <div className="actions-bar">
        <button className="btn btn-primary" type="submit">حفظ الوظيفة</button>
      </div>
    </form>
  );
}
