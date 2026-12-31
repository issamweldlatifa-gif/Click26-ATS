import { requireStaff } from "../../../lib/session";
import { getAdminLocale } from "../../../lib/locale";
import { dictFor, fill } from "../../../lib/i18n";
import { roleLabel } from "../../../lib/labels";
import { PageHeader, formatDate, initials } from "../../../lib/ui";
import { saveHero, setStaffRole } from "./actions";
import { signOut } from "../../login/actions";
import { LangSwitch } from "../../../lib/lang-switch";

export const dynamic = "force-dynamic";

type Staff = { id: string; email: string | null; full_name: string | null; role: string; created_at: string };

export default async function SettingsPage() {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const t = d.settings;
  const { supabase, canEdit, role, name } = await requireStaff();
  const [{ data: hero }, { data: staff }, { data: me }] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", "hero").maybeSingle(),
    supabase.from("profiles").select("id, email, full_name, role, created_at").order("created_at", { ascending: true }),
    supabase.auth.getUser(),
  ]);
  const heroValue = (hero?.value ?? {}) as { title?: string; subtitle?: string; title_fr?: string; subtitle_fr?: string; image_url?: string };
  const rows = (staff ?? []) as Staff[];
  const isAdmin = role === "admin";

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />

      <div className="stack">
        <section className="card section">
          <h2>{t.heroTitle}</h2>
          {canEdit ? (
            <form action={saveHero} className="stack">
              <div className="hero-preview" style={{ backgroundImage: `url("${heroValue.image_url || "/hero.jpeg"}")` }} />
              <label>{t.heroImage}
                <input type="file" name="image" accept="image/jpeg,image/png,image/webp" />
              </label>
              <label>{t.heroTitleLabel}
                <input name="title" defaultValue={heroValue.title ?? ""} maxLength={160} />
              </label>
              <label>{t.heroSub}
                <textarea name="subtitle" rows={2} maxLength={400} defaultValue={heroValue.subtitle ?? ""} />
              </label>
              <label>{t.heroTitleFr}
                <input name="title_fr" defaultValue={heroValue.title_fr ?? ""} maxLength={160} dir="ltr" lang="fr" />
              </label>
              <label>{t.heroSubFr}
                <textarea name="subtitle_fr" rows={2} maxLength={400} defaultValue={heroValue.subtitle_fr ?? ""} dir="ltr" lang="fr" />
              </label>
              <div className="form-actions"><button className="btn btn-primary" type="submit">{d.save}</button></div>
            </form>
          ) : (
            <p className="muted">{t.heroViewOnly}</p>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>{t.staffTitle}</h2>
            <span className="muted">{fill(t.accounts, { n: rows.length })}</span>
          </div>
          <div className="table-wrap">
            <table className="cards-mobile">
              <thead>
                <tr><th>{t.colMember}</th><th>{t.colRole}</th><th>{t.colAdded}</th><th>{t.colChange}</th></tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const isMe = p.id === me.user?.id;
                  return (
                    <tr key={p.id}>
                      <td className="cell-main">
                        <div className="person">
                          <span className="avatar">{initials(p.full_name || p.email || "?")}</span>
                          <div>
                            <b>{p.full_name || "—"} {isMe && <span className="badge muted">{t.you}</span>}</b>
                            <small className="ltr">{p.email}</small>
                          </div>
                        </div>
                      </td>
                      <td data-label={t.colRole}><span className={`badge ${p.role === "admin" ? "hired" : p.role === "recruiter" ? "review" : "muted"}`}>{roleLabel(locale, p.role)}</span></td>
                      <td data-label={t.colAdded}>{formatDate(p.created_at, locale)}</td>
                      <td className="cell-actions">
                        {isAdmin && !isMe ? (
                          <form action={setStaffRole} className="inline-form">
                            <input type="hidden" name="id" value={p.id} />
                            <select name="role" defaultValue={p.role} aria-label={t.colRole} style={{ width: "auto" }}>
                              <option value="admin">{roleLabel(locale, "admin")}</option>
                              <option value="recruiter">{roleLabel(locale, "recruiter")}</option>
                              <option value="viewer">{roleLabel(locale, "viewer")}</option>
                            </select>
                            <button className="btn btn-sm" type="submit">{d.save}</button>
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
            <span>{t.addStaffNote}</span>
          </div>
        </section>
        <p className="muted">{fill(t.loggedIn, { name })}</p>
        <section className="card section account">
          <LangSwitch locale={locale} />
          <form action={signOut}>
            <button className="btn logout-btn" type="submit">{d.logout}</button>
          </form>
        </section>
      </div>
    </>
  );
}
