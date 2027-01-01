import Link from "next/link";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor, fill } from "../../../lib/i18n";
import { answerLabel, governorateOptions, statusLabel } from "../../../lib/labels";
import { applyFilters, parseFilters } from "../../../lib/applications-query";
import { PageHeader } from "../../../lib/ui";
import { STAGE_OF, STAGE_TAG } from "../../../lib/stages";
import { FilterBar } from "../../../components/FilterBar";
import { PersonRow } from "../../../components/PersonRow";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
const BOARD_LIMIT = 200;

type SearchParams = Record<string, string | undefined> & { page?: string };

type Row = {
  id: string;
  full_name: string;
  status: ApplicationStatus;
  score: number;
  answers: Record<string, unknown> | null;
  job: { id: string; title: string } | null;
};

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.apps;
  const k = d.kit;
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const view = sp.view === "board" ? "board" : "list";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const { supabase } = await requireStaff();
  const select = "id, full_name, status, score, answers, job:jobs(id, title)";

  const listQuery = applyFilters(
    supabase.from("applications").select(select, { count: "exact" }).order("created_at", { ascending: false }).range(from, from + PAGE_SIZE - 1),
    filters,
  );
  const boardQuery = applyFilters(
    supabase.from("applications").select(select).order("created_at", { ascending: false }).limit(BOARD_LIMIT),
    filters,
  );

  const [listRes, boardRes, jobs] = await Promise.all([
    view === "list" ? listQuery : Promise.resolve(null),
    view === "board" ? boardQuery : Promise.resolve(null),
    supabase.from("jobs").select("id, title").order("title"),
  ]);

  const rows = ((view === "list" ? listRes?.data : boardRes?.data) ?? []) as unknown as Row[];
  const total = listRes?.count ?? rows.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const qs = (overrides: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const base: Record<string, string | number> = { ...filters, view, ...overrides };
    for (const [key, v] of Object.entries(base)) {
      if (v === "" || (key === "page" && v === 1) || (key === "view" && v === "list")) continue;
      p.set(key, String(v));
    }
    const s = p.toString();
    return s ? `/applications?${s}` : "/applications";
  };
  const exportHref = `/api/export/applications?${new URLSearchParams({ ...filters, lang: locale }).toString()}`;
  const keep = { view, stage: filters.stage };

  const meta = (r: Row) => {
    const a = r.answers ?? {};
    return [
      r.job?.title,
      typeof a.experience === "string" ? answerLabel(locale, "experience", a.experience) : null,
      typeof a.residence === "string" ? a.residence : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const rowProps = (r: Row) => ({
    href: `/applications/${r.id}`,
    name: r.full_name,
    meta: meta(r),
    tag: k.st[STAGE_OF[r.status]] ?? statusLabel(locale, r.status),
    tagClass: STAGE_TAG[STAGE_OF[r.status]],
    score: r.score,
  });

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
        keep={keep}
        jobs={(jobs.data ?? []) as { id: string; title: string }[]}
        statuses={APPLICATION_STATUSES.map((s) => ({ value: s, label: statusLabel(locale, s) }))}
        regions={governorateOptions(locale)}
      />

      <div className="chips" role="group" aria-label={k.viewList}>
        <Link className={view === "list" ? "on" : ""} href={qs({ view: "list" })}>{k.viewList}</Link>
        <Link className={view === "board" ? "on" : ""} href={qs({ view: "board" })}>{k.viewBoard}</Link>
      </div>
      <div className="chips" role="group" aria-label={t.allStatuses} hidden={view === "board"}>
        <Link className={filters.stage === "" ? "on" : ""} href={qs({ stage: "", page: 1 })}>{k.all}</Link>
        {k.st.map((label, i) => (
          <Link key={label} className={filters.stage === String(i) ? "on" : ""} href={qs({ stage: i, page: 1 })}>{label}</Link>
        ))}
      </div>

      {view === "list" ? (
        <section className="list-block">
          {rows.map((r) => <PersonRow key={r.id} {...rowProps(r)} />)}
          {rows.length === 0 && <p className="m">{k.noCandidates}</p>}
          <nav className="pager" aria-label={t.colActions}>
            <Link className="btn btn-sm" aria-disabled={page <= 1} href={qs({ page: page - 1 })}>{d.prev}</Link>
            <span className="m">{fill(d.pageOf, { page, pages })}</span>
            <Link className="btn btn-sm" aria-disabled={page >= pages} href={qs({ page: page + 1 })}>{d.next}</Link>
          </nav>
        </section>
      ) : (
        <div className="board">
          {k.st.map((label, i) => {
            const col = rows.filter((r) => STAGE_OF[r.status] === i);
            return (
              <section key={label} className="col">
                <h2>{label}<span>{col.length}</span></h2>
                {col.map((r) => <PersonRow key={r.id} {...rowProps(r)} />)}
                {col.length === 0 && <p className="m">{k.noCandidates}</p>}
              </section>
            );
          })}
        </div>
      )}
      {view === "board" && rows.length >= BOARD_LIMIT && <p className="m">{fill(t.showing, { from: 1, to: BOARD_LIMIT, total: BOARD_LIMIT })}</p>}
    </>
  );
}

