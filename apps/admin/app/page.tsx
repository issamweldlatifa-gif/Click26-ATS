import Link from "next/link";
import { CANDIDATES, JOB_OPTIONS, STATUS_LABELS, type AppStatus, type Candidate } from "../lib/applications";

type SearchParams = { q?: string; job?: string; status?: string; city?: string };

const STATUSES = Object.keys(STATUS_LABELS) as AppStatus[];
const CITIES = Array.from(new Set(CANDIDATES.map((c) => c.city.split(" (")[0])));

function stars(n: number) {
  const full = Math.round(n);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q = "", job = "", status = "", city = "" } = await searchParams;
  const query = q.trim();

  const rows = CANDIDATES.filter((c) => {
    if (job && c.jobId !== job) return false;
    if (status && c.status !== status) return false;
    if (city && !c.city.startsWith(city)) return false;
    if (query && !(c.name.includes(query) || c.phone.includes(query))) return false;
    return true;
  });

  const count = (s: AppStatus) => CANDIDATES.filter((c) => c.status === s).length;
  const gerant = CANDIDATES.filter((c) => c.jobId === "gerant").length;

  return (
    <>
      <header className="header">
        <div>
          <h1>إدارة طلبات الترشح - Click26</h1>
          <p>متابعة وفرز المترشحين لوظائف الوكلاء واللوجستيك في المنستير وتونس</p>
        </div>
        <div className="user">
          <span className="avatar" style={{ background: "#1677ff" }}>ع</span>
          <span>عصام • مدير التوظيف</span>
        </div>
      </header>

      <section className="stats">
        <div className="stat"><span>إجمالي المترشحين</span><b>{CANDIDATES.length}</b><small className="up">+4 هذا الأسبوع</small></div>
        <div className="stat"><span>وكيل / مسير (Gérant)</span><b>{gerant}</b><small>المنستير</small></div>
        <div className="stat"><span>مرشحون للمقابلة</span><b>{count("interview")}</b><small className="up">مجدولون</small></div>
        <div className="stat"><span>بانتظار المراجعة</span><b>{count("review")}</b><small className="blue">قيد التدقيق</small></div>
      </section>

      <form className="toolbar" method="get">
        <a className="btn btn-primary" href="#">+ إضافة وظيفة جديدة</a>
        <span className="spacer" />
        <input name="q" defaultValue={query} placeholder="بحث باسم المترشح، رقم هاتف..." aria-label="بحث" />
        <select name="status" defaultValue={status} aria-label="الحالة">
          <option value="">الحالة: الكل</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select name="city" defaultValue={city} aria-label="الولاية">
          <option value="">الولاية: المنستير</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select name="job" defaultValue={job} aria-label="الوظيفة">
          <option value="">الوظيفة: الكل</option>
          {JOB_OPTIONS.map((j) => <option key={j.id} value={j.id}>{j.label}</option>)}
        </select>
        <button className="btn" type="submit">تطبيق</button>
      </form>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>اسم المترشح</th>
              <th>الوظيفة المطلوبة</th>
              <th>الولاية</th>
              <th>سنوات الخبرة</th>
              <th>التقييم</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => <Row key={c.id} c={c} />)}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty">لا توجد نتائج مطابقة.</div>}
        <div className="footer">
          <span>عرض {rows.length} من أصل {CANDIDATES.length} مترشح</span>
          <Link href="/" className="btn btn-soft">إعادة ضبط الفلاتر</Link>
        </div>
      </div>
    </>
  );
}

function Row({ c }: { c: Candidate }) {
  const initials = c.name.split(" ").slice(0, 2).map((p) => p[0]).join("");
  return (
    <tr>
      <td>
        <div className="person">
          <span className="avatar" style={{ background: c.color }}>{initials}</span>
          <div>
            <b>{c.name}</b>
            <small>{c.phone}</small>
          </div>
        </div>
      </td>
      <td>{c.jobTitle}</td>
      <td>{c.city}</td>
      <td>{c.years}</td>
      <td>
        <span className="stars">{stars(c.rating)}</span>
        <span className="score">{c.rating.toFixed(1)}</span>
      </td>
      <td><span className={`badge ${c.status}`}>{STATUS_LABELS[c.status]}</span></td>
      <td>
        <div className="actions">
          {c.status === "interview" && <button className="btn btn-primary" type="button">تحديد موعد</button>}
          <button className="btn" type="button">عرض الملف / CV</button>
        </div>
      </td>
    </tr>
  );
}
