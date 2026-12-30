import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { STATUS_CLASS, STATUS_LABELS } from "../../lib/labels";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@click26/shared";

type SearchParams = { q?: string; job?: string; status?: string };

export const dynamic = "force-dynamic";

function stars(n: number) {
  return "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n));
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q = "", job = "", status = "" } = await searchParams;
  const { supabase } = await requireStaff();
  const search = q.replace(/[,()*%]/g, "").trim();

  let query = supabase
    .from("applications")
    .select("id, reference, full_name, email, phone, status, score, created_at, job:jobs(id, title, location)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (status) query = query.eq("status", status);
  if (job) query = query.eq("job_id", job);
  if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,reference.ilike.%${search}%`);

  const [{ data: rows, error }, total, fresh, interview, hired, jobs] = await Promise.all([
    query,
    supabase.from("applications").select("id", { count: "exact", head: true }),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("applications").select("id", { count: "exact", head: true }).in("status", ["shortlisted", "interview"]),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "hired"),
    supabase.from("jobs").select("id, title").order("title"),
  ]);

  type Row = {
    id: string;
    reference: string | null;
    full_name: string;
    email: string;
    phone: string | null;
    status: ApplicationStatus;
    score: number;
    created_at: string;
    job: { id: string; title: string; location: string } | null;
  };
  const list = (rows ?? []) as unknown as Row[];

  return (
    <>
      <header className="header">
        <div>
          <h1>طلبات الترشح</h1>
          <p>متابعة وفرز المترشحين لكل الوظائف المنشورة</p>
        </div>
      </header>

      {error && <p className="err">تعذّر تحميل الطلبات: {error.message}</p>}

      <section className="stats">
        <div className="stat"><span>إجمالي المترشحين</span><b>{total.count ?? 0}</b></div>
        <div className="stat"><span>طلبات جديدة</span><b>{fresh.count ?? 0}</b><small className="blue">بانتظار الفرز</small></div>
        <div className="stat"><span>مرشحون للمقابلة</span><b>{interview.count ?? 0}</b></div>
        <div className="stat"><span>مقبولون نهائياً</span><b>{hired.count ?? 0}</b></div>
      </section>

      <form className="toolbar" method="get">
        <input name="q" defaultValue={search} placeholder="بحث بالاسم، البريد، أو الرقم المرجعي..." aria-label="بحث" />
        <select name="status" defaultValue={status} aria-label="الحالة">
          <option value="">كل الحالات</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <select name="job" defaultValue={job} aria-label="الوظيفة">
          <option value="">كل الوظائف</option>
          {(jobs.data ?? []).map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>
        <button className="btn" type="submit">تطبيق</button>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>المرجع</th>
              <th>المترشح</th>
              <th>الوظيفة</th>
              <th>التقييم</th>
              <th>الحالة</th>
              <th>تاريخ الطلب</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td className="ref">{a.reference}</td>
                <td>
                  <b>{a.full_name}</b>
                  <small className="muted ltr">{a.email}</small>
                </td>
                <td>{a.job?.title ?? "—"}</td>
                <td><span className="stars">{stars(a.score)}</span></td>
                <td><span className={`badge ${STATUS_CLASS[a.status]}`}>{STATUS_LABELS[a.status]}</span></td>
                <td>{new Date(a.created_at).toLocaleDateString("ar-TN")}</td>
                <td><Link className="btn" href={`/applications/${a.id}`}>عرض الملف</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <div className="empty">لا توجد طلبات مطابقة.</div>}
        <div className="footer">
          <span>عرض {list.length} طلب</span>
        </div>
      </div>
    </>
  );
}
