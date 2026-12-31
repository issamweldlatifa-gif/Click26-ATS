"use client";

import { useState } from "react";
import { fill, type AdminDict, type AdminLocale } from "../lib/i18n";
import { mailto, telHref, whatsappHref } from "../lib/contact";

type Props = {
  d: AdminDict;
  locale: AdminLocale;
  name: string;
  email: string | null;
  phone: string | null;
  jobTitle: string;
  reference: string | null;
  interviewDate?: string;
  interviewPlace?: string;
  compact?: boolean;
};

type TemplateKey = "docs" | "interview" | "update";

/** Phone, WhatsApp and e-mail actions for one candidate. Templates open the user's mail app pre-filled. */
export function ContactActions({ d, locale, name, email, phone, jobTitle, reference, interviewDate, interviewPlace, compact }: Props) {
  const t = d.actions;
  const [template, setTemplate] = useState<TemplateKey>("docs");

  const firstName = name.split(/\s+/)[0] || name;
  const vars = {
    name: firstName,
    job: jobTitle,
    ref: reference ?? "",
    date: interviewDate || t.dateTbd,
    place: interviewPlace || t.placeTbd,
  };
  const subjects: Record<TemplateKey, string> = {
    docs: fill(t.mailDocsSubject, vars),
    interview: fill(t.mailInterviewSubject, vars),
    update: fill(t.mailUpdateSubject, vars),
  };
  const bodies: Record<TemplateKey, string> = {
    docs: fill(t.mailDocsBody, vars),
    interview: fill(t.mailInterviewBody, vars),
    update: fill(t.mailUpdateBody, vars),
  };

  return (
    <div className={compact ? "contact-actions compact" : "contact-actions"} lang={locale}>
      {phone && (
        <>
          <a className="chip chip-phone" href={telHref(phone)} dir="ltr">{phone}</a>
          <a className="chip chip-wa" href={whatsappHref(phone)} target="_blank" rel="noreferrer">{t.whatsapp}</a>
        </>
      )}
      {email && (
        <div className="mail-box">
          {!compact && (
            <select aria-label={t.mailTemplate} value={template} onChange={(e) => setTemplate(e.target.value as TemplateKey)}>
              <option value="docs">{t.mailDocs}</option>
              <option value="interview">{t.mailInterview}</option>
              <option value="update">{t.mailUpdate}</option>
            </select>
          )}
          <a
            className="chip chip-mail"
            href={mailto(email, subjects[compact ? "update" : template], bodies[compact ? "update" : template])}
          >
            {t.email}
          </a>
        </div>
      )}
    </div>
  );
}
