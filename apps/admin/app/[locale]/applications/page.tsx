import { notFound } from "next/navigation";
import { isLocale, APPLICATION_STATUSES, type ApplicationStatus, type Locale } from "@click26/shared";
import { APPLICATIONS, STATUS_LABELS } from "../../../lib/applications";

const T = {
  ar: { title: "الطلبات", all: "الكل", ref: "المرجع", candidate: "المترشح", job: "الوظيفة", status: "الحالة", empty: "لا توجد طلبات بهذه الحالة." },
  fr: { title: "Candidatures", all: "Toutes", ref: "Réf.", candidate: "Candidat", job: "Poste", status: "Statut", empty: "Aucune candidature pour ce statut." },
} as const;

export default async function Applications({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = T[typed];
  const { status = "" } = await searchParams;
  const list = APPLICATIONS.filter((a) => !status || a.status === status);

  return (
    <>
      <div className="topbar"><h1>{t.title}</h1></div>
      <div className="card">
        <div className="filters">
          <a className="chip" href={`/${typed}/applications`} aria-current={!status}>{t.all}</a>
          {APPLICATION_STATUSES.map((s: ApplicationStatus) => (
            <a key={s} className="chip" href={`/${typed}/applications?status=${s}`} aria-current={status === s}>
              {STATUS_LABELS[s][typed]}
            </a>
          ))}
        </div>
        {list.length === 0 ? (
          <p style={{ padding: 24, color: "#6b7280" }}>{t.empty}</p>
        ) : (
          <table>
            <thead><tr><th>{t.ref}</th><th>{t.candidate}</th><th>{t.job}</th><th>{t.status}</th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td className="ref">{a.reference}</td>
                  <td>{a.candidate}<div className="muted">{a.email}</div></td>
                  <td>{a.jobTitle[typed]}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS_LABELS[a.status][typed]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
