import { notFound } from "next/navigation";
import Link from "next/link";
import { isLocale, JOBS, type Locale } from "@click26/shared";
import { APPLICATIONS, STATUS_LABELS, type Application } from "../../lib/applications";

const T = {
  ar: { title: "لوحة التحكم", total: "إجمالي الطلبات", newOnes: "طلبات جديدة", interview: "في مقابلة", openJobs: "وظائف مفتوحة", recent: "آخر الطلبات", ref: "المرجع", candidate: "المترشح", job: "الوظيفة", status: "الحالة", applied: "تاريخ التقديم", today: "اليوم", daysAgo: (d: number) => `منذ ${d} يوم` , viewAll: "عرض الكل" },
  fr: { title: "Tableau de bord", total: "Total candidatures", newOnes: "Nouvelles", interview: "En entretien", openJobs: "Postes ouverts", recent: "Candidatures récentes", ref: "Réf.", candidate: "Candidat", job: "Poste", status: "Statut", applied: "Candidature", today: "Aujourd'hui", daysAgo: (d: number) => `il y a ${d} j`, viewAll: "Voir tout" },
} as const;

export default async function Dashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = T[typed];
  const count = (s: Application["status"]) => APPLICATIONS.filter((a) => a.status === s).length;
  const recent = APPLICATIONS.slice(0, 5);

  return (
    <>
      <div className="topbar"><h1>{t.title}</h1></div>
      <div className="stats">
        <div className="stat"><span>{t.total}</span><b>{APPLICATIONS.length}</b></div>
        <div className="stat"><span>{t.newOnes}</span><b>{count("new")}</b></div>
        <div className="stat"><span>{t.interview}</span><b>{count("interview")}</b></div>
        <div className="stat"><span>{t.openJobs}</span><b>{JOBS.length}</b></div>
      </div>
      <div className="card">
        <div className="filters"><strong style={{ fontSize: 15 }}>{t.recent}</strong></div>
        <table>
          <thead>
            <tr><th>{t.ref}</th><th>{t.candidate}</th><th>{t.job}</th><th>{t.status}</th><th>{t.applied}</th></tr>
          </thead>
          <tbody>
            {recent.map((a) => (
              <tr key={a.id}>
                <td className="ref">{a.reference}</td>
                <td>{a.candidate}<div className="muted">{a.email}</div></td>
                <td>{a.jobTitle[typed]}</td>
                <td><span className={`badge ${a.status}`}>{STATUS_LABELS[a.status][typed]}</span></td>
                <td>{a.appliedDays === 0 ? t.today : t.daysAgo(a.appliedDays)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="filters"><Link href={`/${typed}/applications`} className="chip">{t.viewAll}</Link></div>
      </div>
    </>
  );
}
