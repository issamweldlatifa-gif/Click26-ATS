import type { ReactNode } from "react";
import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { signOut } from "../login/actions";

export const dynamic = "force-dynamic";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "•";
}

export default async function AppLayout({ children }: { children: ReactNode }) {
  const staff = await requireStaff();

  if (!staff.role) {
    return (
      <div className="centered">
        <div className="login-card">
          <h1>لا تملك صلاحية الوصول</h1>
          <p className="muted">حسابك مسجّل لكن لم يتم تفعيل دور له بعد. تواصل مع مدير النظام.</p>
          <form action={signOut}>
            <button className="btn" type="submit">تسجيل الخروج</button>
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

  const roleLabel = { admin: "مدير النظام", recruiter: "مسيّر التوظيف", viewer: "مشاهدة فقط" }[staff.role];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="/logo.jpg" alt="Click26" />
          <small>إدارة التوظيف والشراكات</small>
        </div>
        <nav className="nav" aria-label="القائمة الرئيسية">
          <Link href="/">لوحة التحكم</Link>
          <Link href="/applications">طلبات الترشح <span className="count">{applications.count ?? 0}</span></Link>
          <Link href="/jobs">الوظائف المفتوحة <span className="count">{openJobs.count ?? 0}</span></Link>
          <Link href="/interviews">المقابلات المجدولة <span className="count">{upcoming.count ?? 0}</span></Link>
          <Link href="/settings">الإعدادات والصلاحيات</Link>
        </nav>
        <div className="sidebar-foot">
          <div className="person">
            <span className="avatar">{initials(staff.name)}</span>
            <div>
              <b>{staff.name}</b>
              <small className="muted">{roleLabel}</small>
            </div>
          </div>
          <form action={signOut}>
            <button className="btn btn-soft" type="submit">تسجيل الخروج</button>
          </form>
        </div>
      </aside>
      <div className="content">{children}</div>
    </div>
  );
}
