import Link from "next/link";

/** Shown for unknown pages. Labels are bilingual because this route has no locale prop. */
export default function NotFound() {
  return (
    <main className="content-page">
      <div className="container job-detail">
        <h1>الصفحة غير موجودة</h1>
        <p className="job-text">Page introuvable</p>
        <Link className="btn-yellow" href="/ar"><span>الرئيسية · Accueil</span></Link>
      </div>
    </main>
  );
}
