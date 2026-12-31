import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, fill } from "../../lib/i18n";
import { STATUS_CLASS, roleLabel, statusLabel } from "../../lib/labels";
import { PageHeader, formatDate, formatDateTime, initials } from "../../lib/ui";
import { telHref, mailto } from "../../lib/contact";
import type { ApplicationStatus } from "@click26/shared";

export const dynamic = "force-dynamic";

const ICON = {
  people: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm-10 9a6 6 0 0 1 12 0",
  check: "M5 12.5l4.5 4.5L19 7",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3",
};

function Ico({ name }: { name: keyof typeof ICON }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON[name]} />
    </svg>
  );
}

type Upcoming = { id: string; scheduled_at: string; location: string | null; application: { id: string; full_name: string; email: string | null; job: { title: string } | null } | null };
type Recent = { id: string; full_name: string; email: string | null; phone: string | null; reference: string | null; status: ApplicationStatus; created_at: string; job: { title: string } | null };

export default async function Dashboard() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.dash;
  const { supabase, name, fullName, role } = await requireStaff();
  // Greet with the first name only. The e-mail address is never shown in the greeting.
  const firstName = (fullName ?? "").trim().split(/\s+/)[0] ?? "";
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const now = new Date().toISOString();
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);

  const [total, thisWeek, today, hired, scheduled, openJobs, upcoming, recent] = await Promise.all([
    count(supabase.from("applications").select("id", { count: "exact", head: true })),
    count(supabase.from("applications").select("id", { count: "exact", head: true }).gte("created_at", weekAgo)),
    count(supabase.from("applications").select("id", { count: "exact", head: true }).gte("created_at", dayAgo)),
    count(supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "hired")),
    count(supabase.from("interviews").select("id", { count: "exact", head: true }).eq("status", "scheduled")),
    count(supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "published")),
    supabase
      .from("interviews")
      .select("id, scheduled_at, location, application:applications(id, full_name, email, job:jobs(title))")
      .eq("status", "scheduled")
      .gte("scheduled_at", now)
      .order("scheduled_at", { ascending: true })
      .limit(5),
    supabase
      .from("applications")
      .select("id, full_name, email, phone, reference, status, created_at, job:jobs(title)")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const upcomingRows = (upcoming.data ?? []) as unknown as Upcoming[];
  const recentRows = (recent.data ?? []) as unknown as Recent[];

  return (
    <>
      <PageHeader
        title={firstName ? fill(t.hello, { name: firstName }) : t.helloAnon}
        subtitle={<span className="role-badge">{roleLabel(locale, role ?? "")} • {t.city}</span>}
        actions={
          <span className="avatar head-avatar" aria-label={name}>{initials(name || "?")}</span>
        }
      />

      <section className="stats">
        <div className="stat">
          <span className="stat-ico blue"><Ico name="people" /></span>
          <span className="stat-label">{t.total}</span>
          <b>{total}</b>
          <small className="up">{fill(t.thisWeek, { n: thisWeek })}</small>
        </div>
        <div className="stat">
          <span className="stat-ico green"><Ico name="check" /></span>
          <span className="stat-label">{t.hired}</span>
          <b>{hired}</b>
          <small className="up">{t.hiredSub}</small>
        </div>
        <div className="stat">
          <span className="stat-ico amber"><Ico name="calendar" /></span>
          <span className="stat-label">{t.interviews}</span>
          <b>{scheduled}</b>
          <small className="amber-text">{t.interviewsSub}</small>
        </div>
        <div className="stat">
          <span className="stat-ico red"><Ico name="briefcase" /></span>
          <span className="stat-label">{t.openJobs}</span>
          <b>{openJobs}</b>
          <small className="blue">{fill(t.newToday, { n: today })}</small>
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <h2>{t.recent}</h2>
            <Link className="link-btn" href="/applications">{t.allApps}</Link>
          </div>
          {recentRows.length === 0 ? (
            <div className="empty">{t.noApps}</div>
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
                    <td data-label={d.apps.colStatus}><span className={`badge ${STATUS_CLASS[a.status]}`}>{statusLabel(locale, a.status)}</span></td>
                    <td data-label={d.apps.colDate}>{formatDate(a.created_at, locale)}</td>
                    <td className="cell-actions">
                      <div className="row-actions">
                        <Link className="btn btn-sm" href={`/applications/${a.id}`}>{t.view}</Link>
                        {a.phone && <a className="btn btn-sm" href={telHref(a.phone)}>{d.actions.call}</a>}
                        {a.email && <a className="btn btn-sm" href={mailto(a.email, d.actions.mailUpdateSubject.replace("{job}", a.job?.title ?? ""), "")}>{d.actions.email}</a>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>{t.upcoming}</h2>
            <Link className="link-btn" href="/interviews">{t.allInterviews}</Link>
          </div>
          {upcomingRows.length === 0 ? (
            <div className="empty">{t.noUpcoming}</div>
          ) : (
            <ul className="timeline list-pad">
              {upcomingRows.map((i) => (
                <li key={i.id}>
                  <div className="when-chip">{formatDateTime(i.scheduled_at, locale)}</div>
                  <b>{i.application?.full_name ?? "—"}</b>
                  <small className="muted">{i.application?.job?.title ?? ""} · {i.location || t.noLocation}</small>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {role === "viewer" && <p className="muted" style={{ marginTop: 16 }}>{d.viewOnlyNote}</p>}
    </>
  );
}
