"use client";

import { useMemo, useState, type FormEvent } from "react";
import { createPublicClient } from "@click26/db";
import {
  APPLY_COPY,
  CV_MAX_BYTES,
  isAcceptableCv,
  isValidEmail,
  isValidPhone,
  type FormQuestion,
  type Locale,
} from "@click26/shared";

type Copy = (typeof APPLY_COPY)["ar"] | (typeof APPLY_COPY)["fr"];
type Errors = Record<string, string>;

export function ApplyForm({
  locale,
  copy,
  jobId,
  questions,
}: {
  locale: Locale;
  copy: Copy;
  jobId: string;
  questions: FormQuestion[];
}) {
  const supabase = useMemo(() => createPublicClient(), []);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [cvName, setCvName] = useState("");
  const [reference, setReference] = useState<string | null>(null);

  const errText = (key: string) => (errors[key] ? copy.errors[errors[key] as keyof Copy["errors"]] : null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const next: Errors = {};

    if (!get("fullName") || get("fullName").length < 3) next.fullName = "required";
    if (!isValidPhone(get("phone"))) next.phone = "phone";
    if (!get("residence")) next.residence = "required";
    if (!isValidEmail(get("email"))) next.email = "email";
    if (!get("experience")) next.experience = "experience";
    if (!get("availableNow")) next.availableNow = "required";
    if (!get("hasLicense")) next.hasLicense = "required";
    if (get("summary").length < 20) next.summary = "summary";

    const cv = fd.get("cv");
    if (!(cv instanceof File) || !isAcceptableCv(cv) || cv.size > CV_MAX_BYTES) next.cv = "cv";
    if (fd.get("consent") !== "on") next.consent = "consent";

    const answers: Record<string, string> = {};
    for (const q of questions) {
      const value = get(`q_${q.id}`);
      if (q.required && !value) next[`q_${q.id}`] = "required";
      if (value) answers[q.id] = value;
    }

    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0 || !(cv instanceof File)) return;

    setPending(true);
    try {
      const path = `${jobId}/${crypto.randomUUID()}.pdf`;
      const upload = await supabase.storage.from("cvs").upload(path, cv, {
        contentType: "application/pdf",
        upsert: false,
      });
      if (upload.error) throw new Error("UPLOAD_FAILED");

      const { data, error } = await supabase.rpc("submit_application", {
        p_job_id: jobId,
        p_full_name: get("fullName"),
        p_email: get("email"),
        p_phone: get("phone"),
        p_linkedin: null,
        p_cover_letter: get("summary"),
        p_cv_path: path,
        p_answers: {
          ...answers,
          experience: get("experience"),
          availableNow: get("availableNow"),
          hasLicense: get("hasLicense"),
          residence: get("residence"),
          locale,
        },
        p_consent: true,
        p_hp: get("website"),
      });
      if (error) throw error;
      setReference(String(data));
    } catch (err) {
      // Supabase errors are plain objects (PostgrestError), not Error instances.
      const msg = err instanceof Error ? err.message : String((err as { message?: string })?.message ?? "");
      if (msg === "UPLOAD_FAILED") setFormError(copy.errors.uploadFailed);
      else if (msg.includes("RATE_LIMITED")) setFormError(copy.errors.rateLimited);
      else if (msg.includes("JOB_NOT_PUBLISHED")) setFormError(copy.errors.notPublished);
      else setFormError(copy.errors.generic);
    } finally {
      setPending(false);
    }
  }

  if (reference) {
    return (
      <div className="success">
        <h2>{copy.successTitle}</h2>
        <p>{copy.successBody.replace("{ref}", reference)}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />

      <h3 className="sec">{copy.s1}</h3>
      <div className="grid2">
        <Field label={copy.fullName} error={errText("fullName")}>
          <input name="fullName" placeholder={copy.fullNamePh} />
        </Field>
        <Field label={copy.phone} error={errText("phone")}>
          <input name="phone" type="tel" placeholder={copy.phonePh} dir="ltr" />
        </Field>
        <Field label={copy.residence} error={errText("residence")}>
          <input name="residence" placeholder={copy.residencePh} />
        </Field>
        <Field label={copy.email} error={errText("email")}>
          <input name="email" type="email" placeholder={copy.emailPh} dir="ltr" />
        </Field>
      </div>

      <h3 className="sec">{copy.s2}</h3>
      <Field label={copy.experience} error={errText("experience")}>
        <select name="experience" defaultValue="">
          <option value="" disabled>{copy.experiencePh}</option>
          {copy.expOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </Field>
      <Radio name="availableNow" label={copy.availableNow} options={copy.availableOptions} error={errText("availableNow")} />
      <Radio name="hasLicense" label={copy.hasLicense} options={copy.licenseOptions} error={errText("hasLicense")} />

      {questions.length > 0 && (
        <>
          <h3 className="sec">{copy.s2b}</h3>
          {questions.map((q) => (
            <DynamicField key={q.id} q={q} error={errText(`q_${q.id}`)} />
          ))}
        </>
      )}

      <Field label={copy.summary} error={errText("summary")}>
        <textarea name="summary" rows={4} placeholder={copy.summaryPh} />
      </Field>

      <h3 className="sec">{copy.s3}</h3>
      <Field label={copy.cv} error={errText("cv")}>
        <label className="drop">
          <input
            type="file"
            name="cv"
            accept="application/pdf"
            onChange={(e) => setCvName(e.target.files?.[0]?.name ?? "")}
            hidden
          />
          <span>{cvName ? `${copy.cvChosen} ${cvName}` : copy.cvHint}</span>
          <small>{copy.cvLimit}</small>
        </label>
      </Field>

      <label className="consent">
        <input type="checkbox" name="consent" />
        <span>{copy.consent}</span>
      </label>
      {errText("consent") && <p className="err">{errText("consent")}</p>}
      {formError && <p className="err">{formError}</p>}

      <button className="submit" type="submit" disabled={pending}>
        {copy.submit} {pending ? "…" : "←"}
      </button>
      <p className="secure">{copy.secure}</p>
    </form>
  );
}

function DynamicField({ q, error }: { q: FormQuestion; error: string | null | undefined }) {
  const name = `q_${q.id}`;
  if (q.type === "radio") {
    return (
      <div className="field">
        <label>{q.label}{q.required ? " *" : ""}</label>
        <div className="radios">
          {(q.options ?? []).map((o) => (
            <label key={o}>
              <input type="radio" name={name} value={o} /> {o}
            </label>
          ))}
        </div>
        {error && <p className="err">{error}</p>}
      </div>
    );
  }
  if (q.type === "select") {
    return (
      <Field label={q.required ? `${q.label} *` : q.label} error={error}>
        <select name={name} defaultValue="">
          <option value="" disabled>—</option>
          {(q.options ?? []).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </Field>
    );
  }
  if (q.type === "textarea") {
    return (
      <Field label={q.required ? `${q.label} *` : q.label} error={error}>
        <textarea name={name} rows={3} />
      </Field>
    );
  }
  return (
    <Field label={q.required ? `${q.label} *` : q.label} error={error}>
      <input name={name} />
    </Field>
  );
}

function Field({ label, error, children }: { label: string; error: string | null | undefined; children: React.ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {error && <p className="err">{error}</p>}
    </div>
  );
}

function Radio({
  name,
  label,
  options,
  error,
}: {
  name: string;
  label: string;
  options: readonly { value: string; label: string }[];
  error: string | null | undefined;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="radios">
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} value={o.value} /> {o.label}
          </label>
        ))}
      </div>
      {error && <p className="err">{error}</p>}
    </div>
  );
}
