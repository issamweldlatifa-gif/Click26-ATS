import Link from "next/link";

/** Unknown admin pages. Bilingual because the root layout is not used here. */
export default function NotFound() {
  return (
    <div className="centered">
      <div className="login-card">
        <h1>الصفحة غير موجودة</h1>
        <p className="muted">Page introuvable</p>
        <p><Link href="/">الرئيسية · Accueil</Link></p>
      </div>
    </div>
  );
}
