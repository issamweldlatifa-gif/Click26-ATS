"use client";

import {
  cloneElement,
  isValidElement,
  useId,
  useMemo,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from "react";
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
import { ChevronsArrow } from "../../../../../components/TopBar";

type Copy = (typeof APPLY_COPY)["ar"] | (typeof APPLY_COPY)["fr"];
type Errors = Record<string, string>;
type Option = { value: string; label: string };

/**
 * Application form. Sections are cards; every control has a visible label, a required marker
 * and an error linked to it. On a failed submit the page shows a summary and focuses the first bad field.
 */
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
  const errorCount = Object.keys(errors).length;

  // A job replaces a built-in question by reusing its answer key in its own form_schema
  // (e.g. the Gérant form asks experience / availableNow / hasLicense / summary itself).
  const schemaIds = useMemo(() => new Set(questions.map((q) => q.id)), [questions]);
  const showExperience = !schemaIds.has("experience");
  const showAvailable = !schemaIds.has("availableNow");
  const showLicense = !schemaIds.has("hasLicense");
  const showSummary = !schemaIds.has("summary");
  const showReadiness = showExperience || showAvailable || showLicense || showSummary;

  // Section numbers depend on which sections are shown (readiness built-ins, job questions).
  const hasQuestions = questions.length > 0;
  const nReadiness = showReadiness ? 2 : 0;
  const nQuestions = (showReadiness ? 2 : 1) + 1;
  const nCv = nQuestions + (hasQuestions ? 1 : 0);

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
    if (showExperience && !get("experience")) next.experience = "experience";
    if (showAvailable && !get("availableNow")) next.availableNow = "required";
    if (showLicense && !get("hasLicense")) next.hasLicense = "required";
    if (showSummary && get("summary").length < 20) next.summary = "summary";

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
    if (Object.keys(next).length > 0 || !(cv instanceof File)) {
      // Move focus to the first invalid control so keyboard and screen-reader users land on the problem.
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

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
        p_cover_letter: get("summary") || answers.summary || null,
        p_cv_path: path,
        p_answers: {
          ...answers,
          ...(showExperience ? { experience: get("experience") } : {}),
          ...(showAvailable ? { availableNow: get("availableNow") } : {}),
          ...(showLicense ? { hasLicense: get("hasLicense") } : {}),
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
      <section className="fcard success-card" role="status">
        <h2>{copy.successTitle}</h2>
        <p>{copy.successBody.replace("{ref}", reference)}</p>
      </section>
    );
  }

  return (
    <form className="apply-form" onSubmit={onSubmit} noValidate>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="visually-hidden" />

      {errorCount > 0 && (
        <p className="err-summary" role="alert">
          {copy.errorSummary}
        </p>
      )}

      <Section n={1} title={copy.s1}>
        <div className="grid2">
          <Field label={copy.fullName} error={errText("fullName")} required>
            <input name="fullName" autoComplete="name" placeholder={copy.fullNamePh} />
          </Field>
          <Field label={copy.phone} error={errText("phone")} required>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={copy.phonePh} dir="ltr" />
          </Field>
          <Field label={copy.email} error={errText("email")} required>
            <input name="email" type="email" inputMode="email" autoComplete="email" placeholder={copy.emailPh} dir="ltr" />
          </Field>
          <Field label={copy.residence} error={errText("residence")} required>
            <input name="residence" autoComplete="address-level2" placeholder={copy.residencePh} />
          </Field>
        </div>
      </Section>

      {showReadiness && (
        <Section n={nReadiness} title={copy.s2}>
          {showExperience && (
            <Field label={copy.experience} error={errText("experience")} required>
              <select name="experience" defaultValue="">
                <option value="" disabled>
                  {copy.experiencePh}
                </option>
                {copy.expOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {showAvailable && (
            <ChoiceGroup name="availableNow" label={copy.availableNow} options={copy.availableOptions} error={errText("availableNow")} required />
          )}
          {showLicense && (
            <ChoiceGroup name="hasLicense" label={copy.hasLicense} options={copy.licenseOptions} error={errText("hasLicense")} required />
          )}
          {showSummary && (
            <Field label={copy.summary} error={errText("summary")} required>
              <textarea name="summary" rows={4} placeholder={copy.summaryPh} />
            </Field>
          )}
        </Section>
      )}

      {hasQuestions && (
        <Section n={nQuestions} title={copy.s2b}>
          {questions.map((q) => (
            <DynamicField key={q.id} q={q} error={errText(`q_${q.id}`)} />
          ))}
        </Section>
      )}

      <Section n={nCv} title={copy.s3}>
        <CvField label={copy.cv} error={errText("cv")} hint={copy.cvHint} limit={copy.cvLimit} chosen={cvName} chosenLabel={copy.cvChosen} onPick={setCvName} />
      </Section>

      <section className="fcard">
        <label className="consent">
          <input type="checkbox" name="consent" aria-invalid={!!errText("consent")} aria-describedby={errText("consent") ? "consent-err" : undefined} />
          <span>
            {copy.consent} <span className="req" aria-hidden="true">*</span>
          </span>
        </label>
        {errText("consent") && (
          <p className="err" id="consent-err">
            {errText("consent")}
          </p>
        )}
      </section>

      {formError && (
        <p className="err-summary" role="alert">
          {formError}
        </p>
      )}

      <div className="submit-row">
        <button className="btn-blue submit-btn" type="submit" disabled={pending}>
          <span>{pending ? copy.sending : copy.submit}</span>
          {!pending && <ChevronsArrow />}
        </button>
        <p className="hint">{copy.requiredNote}</p>
        <p className="secure">{copy.secure}</p>
      </div>
    </form>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="fcard">
      <header className="fcard-head">
        <span className="fcard-num" aria-hidden="true">{n}</span>
        <h2>{title}</h2>
      </header>
      <div className="fcard-body">{children}</div>
    </section>
  );
}

/**
 * Wraps one control with a label and error. The control gets id, required, aria-invalid and
 * aria-describedby through cloneElement, so the label and error are programmatically linked.
 */
function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error: string | null | undefined;
  required?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const errId = `${id}-err`;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id,
        required: !!required,
        "aria-invalid": !!error,
        "aria-describedby": error ? errId : undefined,
      })
    : children;
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      {control}
      {error && (
        <p className="err" id={errId}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Radio choices shown as selectable tiles. Each tile is a real radio input, so keyboard and screen readers work. */
function ChoiceGroup({
  name,
  label,
  options,
  error,
  required,
}: {
  name: string;
  label: string;
  options: readonly Option[];
  error: string | null | undefined;
  required?: boolean;
}) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <fieldset className={`field fieldset${error ? " has-error" : ""}`} aria-describedby={error ? errId : undefined}>
      <legend>
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </legend>
      <div className="choices">
        {options.map((o) => (
          <label key={o.value} className="choice">
            <input type="radio" name={name} value={o.value} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="err" id={errId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function DynamicField({ q, error }: { q: FormQuestion; error: string | null | undefined }) {
  const name = `q_${q.id}`;
  if (q.type === "radio") {
    return (
      <ChoiceGroup
        name={name}
        label={q.label}
        options={(q.options ?? []).map((o) => ({ value: o, label: o }))}
        error={error}
        required={q.required}
      />
    );
  }
  if (q.type === "select") {
    return (
      <Field label={q.label} error={error} required={q.required}>
        <select name={name} defaultValue="">
          <option value="" disabled>
            —
          </option>
          {(q.options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </Field>
    );
  }
  if (q.type === "textarea") {
    return (
      <Field label={q.label} error={error} required={q.required}>
        <textarea name={name} rows={3} />
      </Field>
    );
  }
  return (
    <Field label={q.label} error={error} required={q.required}>
      <input name={name} />
    </Field>
  );
}

/** CV picker: a visible drop area that is also a real file input. */
function CvField({
  label,
  error,
  hint,
  limit,
  chosen,
  chosenLabel,
  onPick,
}: {
  label: string;
  error: string | null | undefined;
  hint: string;
  limit: string;
  chosen: string;
  chosenLabel: string;
  onPick: (name: string) => void;
}) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        <span className="req" aria-hidden="true"> *</span>
      </label>
      <label className="drop" htmlFor={id}>
        <input
          id={id}
          type="file"
          name="cv"
          accept="application/pdf"
          required
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          className="visually-hidden"
          onChange={(e) => onPick(e.target.files?.[0]?.name ?? "")}
        />
        <span className="drop-main">{chosen ? `${chosenLabel} ${chosen}` : hint}</span>
        <small>{limit}</small>
      </label>
      {error && (
        <p className="err" id={errId}>
          {error}
        </p>
      )}
    </div>
  );
}
