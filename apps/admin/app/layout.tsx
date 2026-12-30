import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
import { CANDIDATES } from "../lib/applications";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <div className="brand">
              <img src="/logo.jpg" alt="Click26" />
              <div>
                <small>إدارة الموظفين والشركاء</small>
              </div>
            </div>
            <nav className="nav">
              <Link href="/" aria-current="page"><span>لوحة التحكم</span></Link>
              <Link href="/"><span>طلبات الترشح</span><span className="count">{CANDIDATES.length}</span></Link>
              <Link href="#" className="off"><span>الوظائف المفتوحة</span><span className="count">4</span></Link>
              <Link href="#" className="off"><span>المقابلات المجدولة</span><span className="count">6</span></Link>
              <Link href="#" className="off"><span>الإعدادات والصلاحيات</span></Link>
            </nav>
          </aside>
          <div className="content">{children}</div>
        </div>
      </body>
    </html>
  );
}
