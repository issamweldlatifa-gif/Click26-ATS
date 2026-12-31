import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { STATUS_CLASS, STATUS_LABELS } from "../../lib/labels";
import { PageHeader, formatDate, formatDateTime, initials, stars } from "../../lib/ui";
import type { ApplicationStatus } from "@click26/shared";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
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
      <PageHeader
        title="لوحة التحكم"
        subtitle={`مرحباً ${name || ""}، هذه نظرة عامة على التوظيف في المنستير وتونس`}
      />

      <section className="stats">
        <div className="stat"><span>إجمالي المترشحين</span><b>{total}</b><small className="up">+{thisWeek} هذا الأسبوع</small></div>
        <div className="stat"><span>بانتظار المراجعة</span><b>{pending}</b><small className="blue">بانتظار الفرز</small></div>
        <div className="stat"><span>مرشحون للمقابلة</span><b>{shortlisted}</b><small>{scheduled} مجدولون</small></div>
        <div className="stat"><span>مقبولون نهائياً</span><b>{hired}</b><small>من كل الوظائف</small></div>
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <h2>المقابلات القادمة</h2>
            <Link className="btn btn-sm" href="/interviews">كل المقابلات</Link>
          </div>
          {upcomingRows.length === 0 ? (
            <div className="empty">لا توجد مقابلات مجدولة.</div>
          ) : (
            <ul className="timeline list-pad">
              {upcomingRows.map((i) => (
                <li key={i.id}>
                  <b>{i.application?.full_name ?? "—"}</b>
                  <small className="muted">{formatDateTime(i.scheduled_at)} · {i.location || "بدون مكان"}</small>
                  <small className="muted">{i.application?.job?.title ?? ""}</small>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>آخر الطلبات</h2>
            <Link className="btn btn-sm" href="/applications">كل الطلبات</Link>
          </div>
          {recentRows.length === 0 ? (
            <div className="empty">لا توجد طلبات بعد.</div>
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
                    <td data-label="الحالة"><span className={`badge ${STATUS_CLASS[a.status]}`}>{STATUS_LABELS[a.status]}</span></td>
                    <td data-label="التاريخ">{formatDate(a.created_at)}</td>
                    <td className="cell-actions"><Link className="btn btn-sm" href={`/applications/${a.id}`}>عرض</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
      {role === "viewer" && <p className="muted" style={{ marginTop: 16 }}>وضع العرض فقط: دورك لا يسمح بتعديل البيانات.</p>}
    </>
  );
}
