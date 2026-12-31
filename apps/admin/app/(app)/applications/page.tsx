import Link from "next/link";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor, fill } from "../../../lib/i18n";
import { STATUS_CLASS, answerLabel, governorateOptions, statusLabel } from "../../../lib/labels";
import { applyFilters, parseFilters } from "../../../lib/applications-query";
import { PageHeader, formatDate, initials, stars } from "../../../lib/ui";
import { telHref } from "../../../lib/contact";
import { FilterBar } from "../../../components/FilterBar";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

type SearchParams = Record<string, string | undefined> & { page?: string };

type Row = {
  id: string;
  reference: string | null;
  full_name: string;
  phone: string | null;
  email: string | null;
  status: ApplicationStatus;
  score: number;
  created_at: string;
  answers: Record<string, unknown> | null;
  cv_path: string | null;
  job: { id: string; title: string } | null;
};

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.apps;
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const { supabase, canEdit } = await requireStaff();

  const query = applyFilters(
    supabase
      .from("applications")
      .select("id, reference, full_name, phone, email, status, score, created_at, answers, cv_path, job:jobs(id, title)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
    filters,
  );

  const [{ data, count, error }, jobs] = await Promise.all([query, supabase.from("jobs").select("id, title").order("title")]);

  const rows = (data ?? []) as unknown as Row[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const shownFrom = total === 0 ? 0 : from + 1;
  const shownTo = from + rows.length;

  // Signed CV links for this page only (5 minutes each).
  const cvLinks = new Map<string, string>();
  await Promise.all(
    rows.filter((r) => r.cv_path).map(async (r) => {
      const { data: signed } = await supabase.storage.from("cvs").createSignedUrl(r.cv_path as string, 300);
      if (signed?.signedUrl) cvLinks.set(r.id, signed.signedUrl);
    }),
  );

  const qs = (overrides: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const base: Record<string, string | number> = { ...filters, ...overrides };
    for (const [k, v] of Object.entries(base)) {
      if (v === "" || (k === "page" && v === 1)) continue;
      p.set(k, String(v));
    }
    const s = p.toString();
    return s ? `/applications?${s}` : "/applications";
  };
  const exportHref = `/api/export/applications?${new URLSearchParams({ ...filters, lang: locale }).toString()}`;

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        actions={<a className="btn" href={exportHref}>{d.actions.exportCsv}</a>}
      />

      <FilterBar
        d={d}
        filters={filters}
        jobs={(jobs.data ?? []) as { id: string; title: string }[]}
        statuses={APPLICATION_STATUSES.map((s) => ({ value: s, label: statusLabel(locale, s) }))}
        regions={governorateOptions(locale)}
      />

      {error && <p className="err">{fill(t.loadError, { msg: error.message })}</p>}

      <div className="card">
        <div className="table-wrap">
          <table className="cards-mobile">
            <thead>
              <tr>
                <th>{t.colCandidate}</th>
                <th>{t.colJob}</th>
                <th>{t.colRegion}</th>
                <th>{t.colExp}</th>
                <th>{t.colRating}</th>
                <th>{t.colStatus}</th>
                <th>{t.colDate}</th>
                <th>{t.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const answers = a.answers ?? {};
                const res = typeof answers.residence === "string" ? answers.residence : "—";
                const exp = typeof answers.experience === "string" ? answerLabel(locale, "experience", answers.experience) : "—";
                const cv = cvLinks.get(a.id);
                return (
                  <tr key={a.id}>
                    <td className="cell-main">
                      <div className="person">
                        <span className="avatar">{initials(a.full_name)}</span>
                        <div>
                          <Link className="name-link" href={`/applications/${a.id}`}><b>{a.full_name}</b></Link>
                          {a.phone ? <a className="ltr small-link" href={telHref(a.phone)} dir="ltr">{a.phone}</a> : <small className="ltr">—</small>}
                          {a.email && <a className="ltr small-link" href={`mailto:${a.email}`} dir="ltr">{a.email}</a>}
                        </div>
                      </div>
                    </td>
                    <td data-label={t.colJob}>{a.job?.title ?? "—"}</td>
                    <td data-label={t.colRegion}>{res}</td>
                    <td data-label={t.colExp}>{exp}</td>
                    <td data-label={t.colRating}><span className="stars" aria-label={fill(t.outOf, { n: a.score })}>{stars(a.score)}</span> <small className="muted">{fill(t.outOf, { n: a.score })}</small></td>
                    <td data-label={t.colStatus}><span className={`badge ${STATUS_CLASS[a.status]}`}>{statusLabel(locale, a.status)}</span></td>
                    <td data-label={t.colDate}>{formatDate(a.created_at, locale)}</td>
                    <td className="cell-actions">
                      <div className="row-actions">
                        <Link className="btn btn-sm" href={`/applications/${a.id}`}>{t.viewFile}</Link>
                        {cv && <a className="btn btn-sm btn-soft" href={cv} target="_blank" rel="noreferrer">{t.cv}</a>}
                        {canEdit && <Link className="btn btn-sm" href={`/applications/${a.id}#interview`}>{t.schedule}</Link>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="empty">{t.noMatch}</div>}
        <div className="footer">
          <span>{fill(t.showing, { from: shownFrom, to: shownTo, total })}</span>
          <nav className="pager" aria-label={t.colActions}>
            <Link className="btn btn-sm" aria-disabled={page <= 1} href={qs({ page: page - 1 })}>{d.prev}</Link>
            <span className="muted">{fill(d.pageOf, { page, pages })}</span>
            <Link className="btn btn-sm" aria-disabled={page >= pages} href={qs({ page: page + 1 })}>{d.next}</Link>
          </nav>
        </div>
      </div>
    </>
  );
}
