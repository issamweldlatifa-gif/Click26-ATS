import type { ReactNode } from "react";
import { dateLocale, type AdminLocale } from "./i18n";

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "•";
}

export function stars(score: number) {
  const n = Math.min(5, Math.max(0, Math.round(score)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="header-actions">{actions}</div>}
    </header>
  );
}

export function formatDate(iso: string, locale: AdminLocale) {
  return new Date(iso).toLocaleDateString(dateLocale(locale), { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(iso: string, locale: AdminLocale) {
  // Interviews are always shown in Tunisia time, whatever the server timezone is.
  return new Date(iso).toLocaleString(dateLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tunis" });
}

/** Strips characters that would break PostgREST filter syntax. */
export function cleanSearch(q: string) {
  return q.replace(/[,()*%_\\]/g, "").trim().slice(0, 80);
}
