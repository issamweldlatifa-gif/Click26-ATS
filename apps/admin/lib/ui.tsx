import type { ReactNode } from "react";

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "•";
}

export function stars(score: number) {
  const n = Math.min(5, Math.max(0, Math.round(score)));
  return "★".repeat(n) + "☆".repeat(5 - n);
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="header-actions">{actions}</div>}
    </header>
  );
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-TN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("ar-TN", { dateStyle: "medium", timeStyle: "short" });
}

/** Strips characters that would break PostgREST filter syntax. */
export function cleanSearch(q: string) {
  return q.replace(/[,()*%\\]/g, "").trim().slice(0, 80);
}
