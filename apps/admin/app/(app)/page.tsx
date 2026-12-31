import Link from "next/link";
import type { ApplicationStatus } from "@click26/shared";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, fill } from "../../lib/i18n";
import { answerLabel, roleLabel } from "../../lib/labels";
import { STAGE_OF, STAGE_STATUSES, STAGE_TAG } from "../../lib/stages";
import { PersonRow } from "../../components/PersonRow";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  full_name: string;
  status: ApplicationStatus;
  score: number;
  answers: Record<string, unknown> | null;
  job: { title: string } | null;
};

export default async function Dashboard() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.dash;
  const k = d.kit;
  const { supabase, fullName, role } = await requireStaff();
  // Greet with the first name only. The e-mail address is never shown.
  const firstName = (fullName ?? "").trim().split(/\s+/)[0] ?? "";

  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const appCount = () => supabase.from("applications").select("id", { count: "exact", head: true });

  const [total, stageCounts, jobs, toProcess] = await Promise.all([
    count(appCount()),
    Promise.all(STAGE_STATUSES.map((s) => count(appCount().in("status", s)))),
    supabase.from("jobs").select("id, title").eq("status", "published").order("title"),
    supabase
      .from("applications")
      .select("id, full_name, status, score, answers, job:jobs(title)")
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

  return (
    <>
      <section className="hero">
        <h1>{firstName ? fill(t.hello, { name: firstName }) : t.helloAnon}</h1>
        <div className="m">
          {fill(k.toReadFirst, { n: newCount })} · <span className="role-badge">{roleLabel(locale, role ?? "")} • {t.city}</span>
        </div>
        <div className="stats">
          <div><strong>{total}</strong><span className="m">{k.statTotal}</span></div>
          <div><strong>{newCount}</strong><span className="m">{k.statNew}</span></div>
          <div><strong>{interviewCount}</strong><span className="m">{k.statInterview}</span></div>
          <div><strong>{acceptedCount}</strong><span className="m">{k.statAccepted}</span></div>
        </div>
      </section>

      <div className="two">
        <section className="card">
          <h2>{k.toProcess}</h2>
          {rows.length === 0 && <p className="m">{k.allDone}</p>}
          {rows.map((r) => (
            <PersonRow
              key={r.id}
              href={`/applications/${r.id}`}
              name={r.full_name}
              meta={[r.job?.title, typeof r.answers?.experience === "string" ? answerLabel(locale, "experience", r.answers.experience) : null, typeof r.answers?.residence === "string" ? r.answers.residence : null].filter(Boolean).join(" · ")}
              tag={k.st[STAGE_OF[r.status]]}
              tagClass={STAGE_TAG[STAGE_OF[r.status]]}
              score={r.score}
            />
          ))}
        </section>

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
      </div>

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

      {role === "viewer" && <p className="m" style={{ marginTop: 16 }}>{d.viewOnlyNote}</p>}
    </>
  );
}
