"use client";

import { useActionState, useState } from "react";
import type { APPLY_COPY } from "@click26/shared";
import { submitApplication, type ApplyState } from "./actions";

type Copy = (typeof APPLY_COPY)["ar"] | (typeof APPLY_COPY)["fr"];

const initial: ApplyState = { status: "idle" };

export function ApplyForm({ copy }: { copy: Copy }) {
  const [state, action, pending] = useActionState(submitApplication, initial);
  const [cvName, setCvName] = useState<string>("");
  const err = (key: string) => (state.errors?.[key] ? copy.errors[state.errors[key] as keyof Copy["errors"]] : null);

  if (state.status === "ok") {
    return (
      <div className="success">
        <h2>{copy.successTitle}</h2>
        <p>{copy.successBody.replace("{ref}", state.reference ?? "")}</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate>
      <h3 className="sec">{copy.s1}</h3>
      <div className="grid2">
        <Field label={copy.fullName} error={err("fullName")}>
          <input name="fullName" placeholder={copy.fullNamePh} />
        </Field>
        <Field label={copy.phone} error={err("phone")}>
          <input name="phone" type="tel" placeholder={copy.phonePh} dir="ltr" />
        </Field>
        <Field label={copy.residence} error={err("residence")}>
          <input name="residence" placeholder={copy.residencePh} />
        </Field>
        <Field label={copy.email} error={err("email")}>
          <input name="email" type="email" placeholder={copy.emailPh} dir="ltr" />
        </Field>
      </div>

      <h3 className="sec">{copy.s2}</h3>
      <Field label={copy.experience} error={err("experience")}>
        <select name="experience" defaultValue="">
          <option value="" disabled>{copy.experiencePh}</option>
          {copy.expOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </Field>

      <Radio name="availableNow" label={copy.availableNow} options={copy.availableOptions} error={err("availableNow")} />
      <Radio name="hasLicense" label={copy.hasLicense} options={copy.licenseOptions} error={err("hasLicense")} />

      <Field label={copy.summary} error={err("summary")}>
        <textarea name="summary" rows={4} placeholder={copy.summaryPh} />
      </Field>

      <h3 className="sec">{copy.s3}</h3>
      <Field label={copy.cv} error={err("cv")}>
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
      {err("consent") && <p className="err">{err("consent")}</p>}
      {state.status === "error" && !state.errors?.consent && <p className="err">{copy.errors.generic}</p>}

      <button className="submit" type="submit" disabled={pending}>
        {copy.submit} {pending ? "…" : "←"}
      </button>
      <p className="secure">{copy.secure}</p>
    </form>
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
