import type { ReactNode } from "react";
import Link from "next/link";
import { requireStaff } from "../../lib/session";
import { signOut } from "../login/actions";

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

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="/logo.jpg" alt="Click26" />
          <small>إدارة التوظيف والشراكات</small>
        </div>
        <nav className="nav">
          <Link href="/">طلبات الترشح</Link>
          <Link href="/jobs">الوظائف</Link>
          <Link href="/settings">الواجهة الرئيسية</Link>
        </nav>
        <div className="sidebar-foot">
          <div className="muted">{staff.name}</div>
          <div className="muted">الدور: {staff.role}</div>
          <form action={signOut}>
            <button className="btn btn-soft" type="submit">تسجيل الخروج</button>
          </form>
        </div>
      </aside>
      <div className="content">{children}</div>
    </div>
  );
}
