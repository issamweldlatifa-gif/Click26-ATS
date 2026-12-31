import type { ReactNode } from "react";
import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { roleLabel } from "../../lib/labels";
import { initials } from "../../lib/ui";
import { LangSwitch } from "../../lib/lang-switch";
import { signOut } from "../login/actions";
import { NavToggle } from "../../components/NavToggle";

export const dynamic = "force-dynamic";

const ICON = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  job: "M4 8h16v11H4zM9 8V5h6v3",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 12h2m12 0h2M12 4v2m0 12v2",
  out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  menu: "M4 7h16M4 12h16M4 17h16",
} as const;

function Ico({ name }: { name: keyof typeof ICON }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON[name]} />
    </svg>
  );
}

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
      <NavToggle />
      <input type="checkbox" id="nav-toggle" className="nav-toggle" tabIndex={-1} aria-hidden="true" />

      <header className="m-top">
        <label htmlFor="nav-toggle" className="burger" aria-label={d.nav.menu} role="button" tabIndex={0}>
          <Ico name="menu" />
        </label>
        <img src={logoSrc(locale, "light")} alt="Click26" className="m-logo" />
        <span className="avatar">{initials(staff.name)}</span>
      </header>
      <label htmlFor="nav-toggle" className="scrim" aria-hidden="true" />

      <aside className="sidebar">
        <div className="brand">
          <img src={logoSrc(locale, "light")} alt="Click26" />
          <small>{d.appTagline}</small>
        </div>
        <nav className="nav" aria-label={d.nav.menu}>
          <div className="nav-label">{d.nav.menu}</div>
          <Link href="/"><Ico name="home" /><span className="lbl">{d.nav.dashboard}</span></Link>
          <Link href="/applications"><Ico name="doc" /><span className="lbl">{d.nav.applications}</span><span className="count">{applications.count ?? 0}</span></Link>
          <Link href="/jobs"><Ico name="job" /><span className="lbl">{d.nav.jobs}</span><span className="count">{openJobs.count ?? 0}</span></Link>
          <Link href="/interviews"><Ico name="cal" /><span className="lbl">{d.nav.interviews}</span><span className="count">{upcoming.count ?? 0}</span></Link>
          <Link href="/settings"><Ico name="gear" /><span className="lbl">{d.nav.settings}</span></Link>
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
              <button className="logout" type="submit"><Ico name="out" /><span>{d.logout}</span></button>
            </form>
          </div>
        </div>
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}
