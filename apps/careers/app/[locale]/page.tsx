import Link from "next/link";
import { notFound } from "next/navigation";
import { getCopy, isLocale, type Locale } from "@click26/shared";
import { DEPARTMENT_LABELS, JOBS, type Job } from "../../lib/jobs";

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; dept?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const { q = "", dept = "" } = await searchParams;

  const query = q.trim().toLowerCase();
  const jobs = JOBS.filter((job: Job) => {
    const matchesDept = !dept || job.department === dept;
    const matchesQuery = !query || job.title[typed].toLowerCase().includes(query);
    return matchesDept && matchesQuery;
  });

  const departments = Object.keys(DEPARTMENT_LABELS) as Job["department"][];

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>{t.heroTitle}</h1>
          <p>{t.heroSubtitle}</p>
          <form className="search" action={`/${typed}`} method="get">
            <input name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} />
            {dept && <input type="hidden" name="dept" value={dept} />}
            <button className="btn" type="submit">{t.search}</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{t.stepsTitle}</h2>
          <div className="steps">
            {t.steps.map((step, i) => (
              <div className="step" key={step}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container jobs-layout">
          <aside className="filters" aria-label={t.filterTitle}>
            <h3>{t.filterTitle}</h3>
            <Link href={`/${typed}${query ? `?q=${encodeURIComponent(q)}` : ""}`} aria-current={!dept}>
              {t.allDepartments}
            </Link>
            {departments.map((d) => (
              <Link
                key={d}
                href={`/${typed}?dept=${d}${query ? `&q=${encodeURIComponent(q)}` : ""}`}
                aria-current={dept === d}
              >
                {DEPARTMENT_LABELS[d][typed]}
              </Link>
            ))}
          </aside>

          <div>
            <h2>
              {t.jobsTitle} <span className="tag">{jobs.length} {t.openRoles}</span>
            </h2>
            {jobs.length === 0 && <p className="empty">{t.noResults}</p>}
            {jobs.map((job) => (
              <article className="job-row" key={job.id}>
                <div>
                  <h3>{job.title[typed]}</h3>
                  <div className="job-meta">
                    <span>{DEPARTMENT_LABELS[job.department][typed]}</span>
                    <span>{job.city[typed]}</span>
                    <span>{job.type[typed]}</span>
                  </div>
                </div>
                <Link className="apply" href={`/${typed}/jobs/${job.id}`}>{t.apply}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
