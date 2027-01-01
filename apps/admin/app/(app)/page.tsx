import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, fill } from "../../lib/i18n";
import { STAGE_STATUSES } from "../../lib/stages";
import { initials } from "../../lib/ui";

export const dynamic = "force-dynamic";

const P = {
  list: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  msg: "M4 5h16v12H9l-5 4z",
  cal: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  check: "M5 12l5 5 9-10",
  plus: "M12 5v14M5 12h14",
  dl: "M12 4v11M7 10l5 5 5-5M5 20h14",
};

function Ico({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

type Row = { id: string; full_name: string };

export default async function Dashboard() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.dash;
  const k = d.kit;
  const { supabase, role } = await requireStaff();

  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const appCount = () => supabase.from("applications").select("id", { count: "exact", head: true });

  const [total, stageCounts, jobs, toProcess] = await Promise.all([
    count(appCount()),
    Promise.all(STAGE_STATUSES.map((s) => count(appCount().in("status", s)))),
    supabase.from("jobs").select("id, title").eq("status", "published").order("title"),
    supabase
      .from("applications")
      .select("id, full_name")
      .eq("status", "new")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const jobRows = (jobs.data ?? []) as { id: string; title: string }[];
  const jobCounts = await Promise.all(jobRows.map((j) => count(appCount().eq("job_id", j.id))));
  const maxStage = Math.max(1, ...stageCounts);
  const maxJob = Math.max(1, ...jobCounts);
  const rows = (toProcess.data ?? []) as unknown as Row[];
  const newCount = stageCounts[0] ?? 0;
  const interviewCount = stageCounts[2] ?? 0;
  const acceptedCount = stageCounts[3] ?? 0;
  const inProgress = newCount + (stageCounts[1] ?? 0) + interviewCount;

  return (
    <>
      <div className="kpis">
        <Link href="/applications">
          {t.total}
          <span><i className="dot"><Ico d={P.list} /></i>{total}</span>
        </Link>
        <Link href="/applications?stage=0">
          {k.statNew}
          <span><i className="dot"><Ico d={P.msg} /></i>{newCount}</span>
        </Link>
        <Link href="/interviews">
          {t.interviews}
          <span><i className="dot"><Ico d={P.cal} /></i>{interviewCount}</span>
        </Link>
        <Link href="/applications?stage=3">
          {k.statAccepted}
          <span><i className="dot"><Ico d={P.check} /></i>{acceptedCount}</span>
        </Link>
      </div>

      <div className="card">
        <h2>{k.overview}</h2>
        <div className="over">
          <Link className="hi" href="/applications">
            {k.inProgress}<strong>{inProgress}</strong>
          </Link>
          <Link href="/jobs">
            {k.publishedOffers}<strong>{jobRows.length}</strong>
          </Link>
        </div>
        <h2 className="sec">{fill(k.toReadN, { n: newCount })}</h2>
        <div className="folk">
          {rows.map((r) => (
            <Link key={r.id} href={`/applications/${r.id}`}>
              <span className="av">{initials(r.full_name)}</span>
              {r.full_name.split(/\s+/)[0]}
            </Link>
          ))}
          {rows.length === 0 && <p className="m">{k.allDone}</p>}
        </div>
      </div>

      <h2 className="sec">{k.quickActions}</h2>
      <div className="quick">
        <Link href="/jobs/new">
          <i className="dot"><Ico d={P.plus} /></i>
          {k.qNewOffer}
        </Link>
        <Link href="/applications?stage=1">
          <i className="dot"><Ico d={P.list} /></i>
          {k.qEvaluate}
        </Link>
        <Link href="/interviews">
          <i className="dot"><Ico d={P.cal} /></i>
          {t.interviews}
        </Link>
        <a href={`/api/export/applications?lang=${locale}`}>
          <i className="dot"><Ico d={P.dl} /></i>
          {k.qExport}
        </a>
      </div>

      <div className="two">
        <section className="card funnel">
          <h2>{k.funnel}</h2>
          {k.st.map((label, i) => (
            <Link key={label} href={`/applications?stage=${i}`} className="funnel-row">
              <span>{label}</span>
              <span className="track"><i style={{ width: `${(stageCounts[i] / maxStage) * 100}%` }} /></span>
              <strong>{stageCounts[i]}</strong>
            </Link>
          ))}
        </section>

        <section className="card bars">
          <h2>{k.byJob}</h2>
          {jobRows.length === 0 && <p className="m">{d.jobs.empty}</p>}
          {jobRows.map((j, i) => (
            <div key={j.id}>
              <span>{j.title}</span>
              <span className="track"><i style={{ width: `${(jobCounts[i] / maxJob) * 100}%` }} /></span>
              <strong>{jobCounts[i]}</strong>
            </div>
          ))}
        </section>
      </div>

      {role === "viewer" && <p className="m" style={{ marginTop: 16 }}>{d.viewOnlyNote}</p>}
    </>
  );
}
