"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { AdminDict } from "../lib/i18n";

import type { ApplicationFilters } from "../lib/applications-query";

type Props = {
  d: AdminDict;
  filters: ApplicationFilters;
  jobs: { id: string; title: string }[];
  statuses: { value: string; label: string }[];
  regions: { value: string; label: string }[];
  /** Values that must survive a filter change (the list view and the stage). */
  keep?: Record<string, string>;
};

/** Filters update the list through the router, so the user sees a pending state straight away. */
export function FilterBar({ d, filters, jobs, statuses, regions, keep }: Props) {
  const t = d.apps;
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const go = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const p = new URLSearchParams();
    for (const [k, v] of data.entries()) if (String(v)) p.set(k, String(v));
    const qs = p.toString();
    startTransition(() => router.push(qs ? `/applications?${qs}` : "/applications"));
  };

  const active = filters.q || filters.job || filters.status || filters.wilaya;

  return (
    <form
      className="filter-bar"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        go(e.currentTarget);
      }}
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement) go(e.currentTarget);
      }}
      aria-busy={pending}
    >
      <input type="search" name="q" defaultValue={filters.q} placeholder={t.search} aria-label={t.search} />
      <select name="job" defaultValue={filters.job} aria-label={t.allJobs}>
        <option value="">{t.allJobs}</option>
        {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
      </select>
      <select name="wilaya" defaultValue={filters.wilaya} aria-label={t.allRegions}>
        <option value="">{t.allRegions}</option>
        {regions.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
      </select>
      <select name="status" defaultValue={filters.status} aria-label={t.allStatuses}>
        <option value="">{t.allStatuses}</option>
        {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      {Object.entries(keep ?? {}).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? d.actions.loading : t.apply}
      </button>
      {active && (
        <button className="btn" type="button" disabled={pending} onClick={() => startTransition(() => router.push("/applications"))}>
          {t.reset}
        </button>
      )}
    </form>
  );
}
