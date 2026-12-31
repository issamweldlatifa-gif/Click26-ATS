import type { ReactNode } from "react";
import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { roleLabel } from "../../lib/labels";
import { initials } from "../../lib/ui";
import { LangSwitch } from "../../lib/lang-switch";
import { signOut } from "../login/actions";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const locale = await getAdminLocale();
  const d = dictFor(locale);
  const staff = await requireStaff();

  if (!staff.role) {
    return (
      <div className="centered">
        <div className="login-card">
          <h1>{d.noAccessTitle}</h1>
          <p className="muted">{d.noAccessNote}</p>
          <form action={signOut}>
            <button className="btn" type="submit">{d.logout}</button>
          </form>
        </div>
      </div>
    );
  }

  const { supabase } = staff;
  const [applications, openJobs, upcoming] = await Promise.all([
    supabase.from("applications").select("id", { count: "exact", head: true }),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase
      .from("interviews")
      .select("id", { count: "exact", head: true })
      .eq("status", "scheduled")
      .gte("scheduled_at", new Date().toISOString()),
  ]);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src={logoSrc(locale, "light")} alt="Click26" />
          <small>{d.appTagline}</small>
        </div>
        <nav className="nav" aria-label={d.nav.menu}>
          <div className="nav-label">{d.nav.menu}</div>
          <Link href="/">{d.nav.dashboard}</Link>
          <Link href="/applications">{d.nav.applications} <span className="count">{applications.count ?? 0}</span></Link>
          <Link href="/jobs">{d.nav.jobs} <span className="count">{openJobs.count ?? 0}</span></Link>
          <Link href="/interviews">{d.nav.interviews} <span className="count">{upcoming.count ?? 0}</span></Link>
          <Link href="/settings">{d.nav.settings}</Link>
        </nav>
        <div className="sidebar-foot">
          <div className="person">
            <span className="avatar">{initials(staff.name)}</span>
            <div>
              <b>{staff.name}</b>
              <small className="muted">{roleLabel(locale, staff.role)}</small>
            </div>
          </div>
          <div className="foot-actions">
            <LangSwitch locale={locale} />
            <form action={signOut}>
              <button className="btn btn-soft btn-sm" type="submit">{d.logout}</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="content">{children}</div>
    </div>
  );
}
