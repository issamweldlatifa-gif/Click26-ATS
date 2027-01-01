import type { ReactNode } from "react";
import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { getAdminLocale } from "../../lib/locale";
import { dictFor, logoSrc } from "../../lib/i18n";
import { LangSwitch } from "../../lib/lang-switch";
import { signOut } from "../login/actions";
import { SideNav, type NavItem } from "../../components/SideNav";
import {
  LayoutDashboard,
  Inbox,
  CalendarClock,
  Briefcase,
  ShieldCheck,
  LogOut,
} from "lucide-react";

export const dynamic = "force-dynamic";

const ICONS: Record<string, ReactNode> = {
  home: <LayoutDashboard size={20} strokeWidth={2} />,
  list: <Inbox size={20} strokeWidth={2} />,
  cal: <CalendarClock size={20} strokeWidth={2} />,
  jobs: <Briefcase size={20} strokeWidth={2} />,
  shield: <ShieldCheck size={20} strokeWidth={2} />,
  out: <LogOut size={20} strokeWidth={2} />,
};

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

  const raw: { href: string; label: string; icon: keyof typeof ICONS }[] = [
    { href: "/", label: d.nav.dashboard, icon: "home" },
    { href: "/applications", label: d.nav.applications, icon: "list" },
    { href: "/interviews", label: d.nav.interviews, icon: "cal" },
    { href: "/jobs", label: d.nav.jobs, icon: "jobs" },
    { href: "/settings", label: d.kit.rights, icon: "shield" },
  ];
  const items: NavItem[] = raw.map((it) => ({ href: it.href, label: it.label, icon: ICONS[it.icon] }));

  return (
    <div className="shell">
      <aside aria-label={d.nav.menu}>
        <div className="logo"><img src={logoSrc(locale, "dark")} alt="Click26" height={34} /></div>
        <SideNav items={items} />
        <div className="side-foot">
          <LangSwitch locale={locale} />
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
