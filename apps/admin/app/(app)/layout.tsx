import type { ReactNode } from "react";
import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { LangSwitch } from "../../lib/lang-switch";
import { signOut } from "../login/actions";
import { SideNav, type NavItem } from "../../components/SideNav";

export const dynamic = "force-dynamic";

const ICON = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  list: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  cal: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  jobs: "M4 8h16v12H4zM9 8V4h6v4",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  bell: "M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 21h4",
  out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
} as const;

function Ico({ name }: { name: keyof typeof ICON }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

  const raw: { href: string; label: string; shortLabel: string; icon: keyof typeof ICON }[] = [
    { href: "/", label: d.nav.dashboard, shortLabel: d.navShort.dashboard, icon: "home" },
    { href: "/applications", label: d.nav.applications, shortLabel: d.navShort.applications, icon: "list" },
    { href: "/interviews", label: d.nav.interviews, shortLabel: d.navShort.interviews, icon: "cal" },
    { href: "/jobs", label: d.nav.jobs, shortLabel: d.navShort.jobs, icon: "jobs" },
    { href: "/settings", label: d.nav.settings, shortLabel: d.navShort.settings, icon: "shield" },
  ];
  const items: NavItem[] = raw.map((it) => ({ href: it.href, label: it.label, shortLabel: it.shortLabel, icon: <Ico name={it.icon} /> }));

  return (
    <div className="shell">
      <aside aria-label={d.nav.menu}>
        <div className="logo">
          <picture className="lg">
            <source media="(prefers-color-scheme:dark)" srcSet={logoSrc(locale, "dark")} />
            <img src={logoSrc(locale, "light")} alt="Click26" />
          </picture>
        </div>
        <SideNav items={items} />
        <div className="side-foot">
          <LangSwitch locale={locale} />
        </div>
      </aside>
      <main>
        <div className="top">
          <picture className="lg">
            <source media="(prefers-color-scheme:dark)" srcSet={logoSrc(locale, "dark")} />
            <img src={logoSrc(locale, "light")} alt="Click26" />
          </picture>
          <Link className="round" href="/applications?stage=0" aria-label={d.kit.bellNew}>
            <Ico name="bell" />
          </Link>
          <form action={signOut}>
            <button className="round" type="submit" aria-label={d.logout}>
              <Ico name="out" />
            </button>
          </form>
          <span className="av">{(staff.name || "?").trim().charAt(0).toUpperCase()}</span>
        </div>
        {children}
      </main>
    </div>
  );
}
