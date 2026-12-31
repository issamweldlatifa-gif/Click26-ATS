import { requireStaff } from "../../../lib/session";
import { ROLE_LABELS } from "../../../lib/labels";
import { PageHeader, formatDate, initials } from "../../../lib/ui";
import { saveHero, setStaffRole } from "./actions";

export const dynamic = "force-dynamic";

type Staff = { id: string; email: string | null; full_name: string | null; role: string; created_at: string };

export default async function SettingsPage() {
  const { supabase, canEdit, role, name } = await requireStaff();
  const [{ data: hero }, { data: staff }, { data: me }] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", "hero").maybeSingle(),
    supabase.from("profiles").select("id, email, full_name, role, created_at").order("created_at", { ascending: true }),
    supabase.auth.getUser(),
  ]);
  const heroValue = (hero?.value ?? {}) as { title?: string; subtitle?: string; image_url?: string };
  const rows = (staff ?? []) as Staff[];
  const isAdmin = role === "admin";

  return (
    <>
      <PageHeader title="الإعدادات والصلاحيات" subtitle="الواجهة الرئيسية للموقع المهني، وفريق العمل وأدوارهم" />

      <div className="stack">
        <section className="card section">
          <h2>الواجهة الرئيسية للموقع المهني</h2>
          {canEdit ? (
            <form action={saveHero} className="stack">
              <div className="hero-preview" style={{ backgroundImage: `url("${heroValue.image_url || "/hero.jpeg"}")` }} />
              <label>صورة الخلفية (JPG, PNG, WebP، 5 MB كحد أقصى)
                <input type="file" name="image" accept="image/jpeg,image/png,image/webp" />
              </label>
              <label>العنوان الرئيسي
                <input name="title" defaultValue={heroValue.title ?? ""} maxLength={160} placeholder="شريكك الموثوق في اللوجستيك والتجارة الإلكترونية." />
              </label>
              <label>النص الفرعي
                <textarea name="subtitle" rows={2} maxLength={400} defaultValue={heroValue.subtitle ?? ""} />
              </label>
              <div className="form-actions"><button className="btn btn-primary" type="submit">حفظ</button></div>
            </form>
          ) : (
            <p className="muted">وضع العرض فقط: دورك لا يسمح بتعديل الواجهة.</p>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>فريق العمل والصلاحيات</h2>
            <span className="muted">{rows.length} حساب</span>
          </div>
          <div className="table-wrap">
            <table className="cards-mobile">
              <thead>
                <tr><th>العضو</th><th>الدور</th><th>تاريخ الإضافة</th><th>تغيير الدور</th></tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const isMe = p.id === me.user?.id;
                  return (
                    <tr key={p.id}>
                      <td className="cell-main">
                        <div className="person">
                          <span className="avatar">{initials(p.full_name || p.email || "؟")}</span>
                          <div>
                            <b>{p.full_name || "—"} {isMe && <span className="badge muted">أنت</span>}</b>
                            <small className="ltr">{p.email}</small>
                          </div>
                        </div>
                      </td>
                      <td data-label="الدور"><span className={`badge ${p.role === "admin" ? "hired" : p.role === "recruiter" ? "review" : "muted"}`}>{ROLE_LABELS[p.role] ?? p.role}</span></td>
                      <td data-label="تاريخ الإضافة">{formatDate(p.created_at)}</td>
                      <td className="cell-actions">
                        {isAdmin && !isMe ? (
                          <form action={setStaffRole} style={{ display: "flex", gap: 6 }}>
                            <input type="hidden" name="id" value={p.id} />
                            <select name="role" defaultValue={p.role} aria-label="الدور" style={{ width: "auto" }}>
                              <option value="admin">مدير النظام</option>
                              <option value="recruiter">مسيّر التوظيف</option>
                              <option value="viewer">مشاهدة فقط</option>
                            </select>
                            <button className="btn btn-sm" type="submit">حفظ</button>
                          </form>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="footer">
            <span>لإضافة موظف جديد: أنشئ حسابه من Supabase Dashboard ← Authentication ← Add user، ثم حدّد دوره هنا.</span>
          </div>
        </section>
        <p className="muted">مسجّل الدخول: {name}</p>
      </div>
    </>
  );
}
