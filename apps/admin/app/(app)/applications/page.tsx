import Link from "next/link";
import { APPLICATION_STATUSES, STATUS_LABELS_AR, type ApplicationStatus } from "@click26/shared";
import { requireStaff } from "../../../lib/session";
import { GOVERNORATES, STATUS_CLASS, STATUS_LABELS, answerLabel } from "../../../lib/labels";
import { PageHeader, cleanSearch, formatDate, initials, stars } from "../../../lib/ui";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

type SearchParams = { q?: string; job?: string; status?: string; wilaya?: string; page?: string };

type Row = {
  id: string;
  reference: string | null;
  full_name: string;
  phone: string | null;
  status: ApplicationStatus;
  score: number;
  created_at: string;
  answers: Record<string, unknown> | null;
  cv_path: string | null;
  job: { id: string; title: string } | null;
};

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = cleanSearch(sp.q ?? "");
  const job = sp.job ?? "";
  const status = sp.status ?? "";
  const wilaya = (GOVERNORATES as readonly string[]).includes(sp.wilaya ?? "") ? (sp.wilaya as string) : "";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  const { supabase, canEdit } = await requireStaff();

  let query = supabase
    .from("applications")
    .select("id, reference, full_name, phone, status, score, created_at, answers, cv_path, job:jobs(id, title)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (status && (APPLICATION_STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);
  if (job) query = query.eq("job_id", job);
  if (wilaya) query = query.ilike("answers->>residence", `%${wilaya}%`);
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,reference.ilike.%${q}%,phone.ilike.%${q}%`);

  const [{ data, count, error }, jobs] = await Promise.all([
    query,
    supabase.from("jobs").select("id, title").order("title"),
  ]);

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
    const base: Record<string, string | number> = { q, job, status, wilaya, ...overrides };
    for (const [k, v] of Object.entries(base)) {
      if (v === "" || (k === "page" && v === 1)) continue;
      p.set(k, String(v));
    }
    const s = p.toString();
    return s ? `/applications?${s}` : "/applications";
  };

  return (
    <>
      <PageHeader
        title="إدارة طلبات الترشح"
        subtitle="متابعة وفرز المترشحين لكل الوظائف المنشورة في المنستير وتونس"
      />

      <div className="toolbar">
        <form method="get" action="/applications">
          <input type="search" name="q" defaultValue={q} placeholder="بحث بالاسم، رقم الهاتف، أو الرقم المرجعي..." aria-label="بحث" />
          <select name="job" defaultValue={job} aria-label="الوظيفة">
            <option value="">كل الوظائف</option>
            {(jobs.data ?? []).map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
          <select name="wilaya" defaultValue={wilaya} aria-label="الولاية">
            <option value="">كل الولايات</option>
            {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <select name="status" defaultValue={status} aria-label="الحالة">
            <option value="">كل الحالات</option>
            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS_AR[s]}</option>)}
          </select>
          <button className="btn btn-primary" type="submit">تطبيق</button>
          {(q || job || status || wilaya) && <Link className="btn" href="/applications">إعادة الضبط</Link>}
        </form>
      </div>

      {error && <p className="err">تعذّر تحميل الطلبات: {error.message}</p>}

      <div className="card">
        <div className="table-wrap">
          <table className="cards-mobile">
            <thead>
              <tr>
                <th>المترشح</th>
                <th>الوظيفة</th>
                <th>الولاية</th>
                <th>سنوات الخبرة</th>
                <th>التقييم</th>
                <th>الحالة</th>
                <th>تاريخ الطلب</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const answers = a.answers ?? {};
                const res = typeof answers.residence === "string" ? answers.residence : "—";
                const exp = typeof answers.experience === "string" ? answerLabel("experience", answers.experience) : "—";
                const cv = cvLinks.get(a.id);
                return (
                  <tr key={a.id}>
                    <td className="cell-main">
                      <div className="person">
                        <span className="avatar">{initials(a.full_name)}</span>
                        <div>
                          <b>{a.full_name}</b>
                          <small className="ltr">{a.phone || "—"}</small>
                        </div>
                      </div>
                    </td>
                    <td data-label="الوظيفة">{a.job?.title ?? "—"}</td>
                    <td data-label="الولاية">{res}</td>
                    <td data-label="سنوات الخبرة">{exp}</td>
                    <td data-label="التقييم"><span className="stars" aria-label={`${a.score} من 5`}>{stars(a.score)}</span> <small className="muted">{a.score} من 5</small></td>
                    <td data-label="الحالة"><span className={`badge ${STATUS_CLASS[a.status]}`}>{STATUS_LABELS[a.status]}</span></td>
                    <td data-label="تاريخ الطلب">{formatDate(a.created_at)}</td>
                    <td className="cell-actions">
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <Link className="btn btn-sm" href={`/applications/${a.id}`}>عرض الملف</Link>
                        {cv && <a className="btn btn-sm btn-soft" href={cv} target="_blank" rel="noreferrer">CV</a>}
                        {canEdit && <Link className="btn btn-sm" href={`/applications/${a.id}#interview`}>تحديد موعد</Link>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="empty">لا توجد طلبات مطابقة.</div>}
        <div className="footer">
          <span>عرض {shownFrom}–{shownTo} من أصل {total} مترشح</span>
          <nav className="pager" aria-label="الصفحات">
            <Link className="btn btn-sm" aria-disabled={page <= 1} href={qs({ page: page - 1 })}>السابق</Link>
            <span className="muted">صفحة {page} من {pages}</span>
            <Link className="btn btn-sm" aria-disabled={page >= pages} href={qs({ page: page + 1 })}>التالي</Link>
          </nav>
        </div>
      </div>
    </>
  );
}
