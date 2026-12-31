import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, fill } from "../../lib/i18n";
import { STATUS_CLASS, statusLabel } from "../../lib/labels";
import { PageHeader, formatDate, formatDateTime, initials } from "../../lib/ui";
import type { ApplicationStatus } from "@click26/shared";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const locale = await getAdminLocale();
  const d = dictFor(locale).dash;
  const common = dictFor(locale);
  const { supabase, name, role } = await requireStaff();
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const now = new Date().toISOString();

  const [total, thisWeek, pending, shortlisted, hired, scheduled, upcoming, recent] = await Promise.all([
    supabase.from("applications").select("id", { count: "exact", head: true }).then((r) => r.count ?? 0),
    supabase.from("applications").select("id", { count: "exact", head: true }).gte("created_at", weekAgo).then((r) => r.count ?? 0),
    supabase.from("applications").select("id", { count: "exact", head: true }).in("status", ["new", "screening"]).then((r) => r.count ?? 0),
    supabase.from("applications").select("id", { count: "exact", head: true }).in("status", ["shortlisted", "interview"]).then((r) => r.count ?? 0),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "hired").then((r) => r.count ?? 0),
    supabase.from("interviews").select("id", { count: "exact", head: true }).eq("status", "scheduled").then((r) => r.count ?? 0),
    supabase
      .from("interviews")
      .select("id, scheduled_at, location, application:applications(id, full_name, job:jobs(title))")
      .eq("status", "scheduled")
      .gte("scheduled_at", now)
      .order("scheduled_at", { ascending: true })
      .limit(5),
    supabase
      .from("applications")
      .select("id, full_name, status, created_at, job:jobs(title)")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  type Upcoming = { id: string; scheduled_at: string; location: string | null; application: { id: string; full_name: string; job: { title: string } | null } | null };
  type Recent = { id: string; full_name: string; status: ApplicationStatus; created_at: string; job: { title: string } | null };
  const upcomingRows = (upcoming.data ?? []) as unknown as Upcoming[];
  const recentRows = (recent.data ?? []) as unknown as Recent[];

  return (
    <>
      <PageHeader title={d.title} subtitle={fill(d.greet, { name: name || "" })} />

      <section className="stats">
        <div className="stat"><span>{d.total}</span><b>{total}</b><small className="up">{fill(d.thisWeek, { n: thisWeek })}</small></div>
        <div className="stat"><span>{d.pending}</span><b>{pending}</b><small className="blue">{d.pendingSub}</small></div>
        <div className="stat"><span>{d.shortlisted}</span><b>{shortlisted}</b><small>{fill(d.scheduled, { n: scheduled })}</small></div>
        <div className="stat"><span>{d.hired}</span><b>{hired}</b><small>{d.hiredSub}</small></div>
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <h2>{d.upcoming}</h2>
            <Link className="btn btn-sm" href="/interviews">{d.allInterviews}</Link>
          </div>
          {upcomingRows.length === 0 ? (
            <div className="empty">{d.noUpcoming}</div>
          ) : (
            <ul className="timeline list-pad">
              {upcomingRows.map((i) => (
                <li key={i.id}>
                  <b>{i.application?.full_name ?? "—"}</b>
                  <small className="muted">{formatDateTime(i.scheduled_at, locale)} · {i.location || d.noLocation}</small>
                  <small className="muted">{i.application?.job?.title ?? ""}</small>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>{d.recent}</h2>
            <Link className="btn btn-sm" href="/applications">{d.allApps}</Link>
          </div>
          {recentRows.length === 0 ? (
            <div className="empty">{d.noApps}</div>
          ) : (
            <table className="cards-mobile">
              <tbody>
                {recentRows.map((a) => (
                  <tr key={a.id}>
                    <td className="cell-main">
                      <div className="person">
                        <span className="avatar">{initials(a.full_name)}</span>
                        <div><b>{a.full_name}</b><small>{a.job?.title ?? "—"}</small></div>
                      </div>
                    </td>
                    <td data-label={common.apps.colStatus}><span className={`badge ${STATUS_CLASS[a.status]}`}>{statusLabel(locale, a.status)}</span></td>
                    <td data-label={common.apps.colDate}>{formatDate(a.created_at, locale)}</td>
                    <td className="cell-actions"><Link className="btn btn-sm" href={`/applications/${a.id}`}>{common.view}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
      {role === "viewer" && <p className="muted" style={{ marginTop: 16 }}>{common.viewOnlyNote}</p>}
    </>
  );
}
