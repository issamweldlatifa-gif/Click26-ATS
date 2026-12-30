import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCopy,
  isLocale,
  JOB_CATEGORY_LABELS,
  JOBS,
  type JobCategory,
  type Locale,
} from "@click26/shared";

const CATEGORIES = Object.keys(JOB_CATEGORY_LABELS) as JobCategory[];

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const { cat = "" } = await searchParams;
  const activeCat = CATEGORIES.includes(cat as JobCategory) ? (cat as JobCategory) : "";
  const jobs = JOBS.filter((j) => !activeCat || j.category === activeCat);

  return (
    <>
      <section className="hero">
        <div className="container topbar">
          <Link href={`/${typed}`} className="logo-chip">
            <img src="/logo.jpg" alt="Click26" />
          </Link>
          <nav className="nav" aria-label="main">
            <Link href={`/${typed}`}>{t.nav.home}</Link>
            <Link href="#">{t.nav.about}</Link>
            <Link href="#">{t.nav.points}</Link>
            <Link href="#jobs" aria-current="page">{t.nav.jobs}</Link>
          </nav>
          <div className="actions">
            <Link className="btn btn-ghost" href="#">{t.contact}</Link>
            <Link className="btn btn-primary" href="#">{t.track}</Link>
          </div>
        </div>

        <div className="container hero-body">
          <div className="hero-content">
            <span className="badge">{t.heroBadge}</span>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroSubtitle}</p>
          </div>
        </div>

        <div className="container highlights">
          <div className="glass">
            <Link className="btn btn-primary" href="#jobs">
              {t.heroCta} ↓
            </Link>
            <ul>
              {t.highlights.map((h, i) => (
                <li key={h}>{String(t.highlights.length - i).padStart(2, "0")}. {h}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="jobs" id="jobs">
        <div className="container">
          <span className="badge">{t.jobsBadge}</span>
          <h2>{t.jobsTitle}</h2>
          <p className="sub">{t.jobsSubtitle}</p>

          <div className="pills">
            <Link className="pill" href={`/${typed}#jobs`} aria-current={!activeCat}>
              {t.all} ({JOBS.length})
            </Link>
            {CATEGORIES.map((c) => (
              <Link key={c} className="pill" href={`/${typed}?cat=${c}#jobs`} aria-current={activeCat === c}>
                {JOB_CATEGORY_LABELS[c][typed]} ({JOBS.filter((j) => j.category === c).length})
              </Link>
            ))}
          </div>

          {jobs.length === 0 && <p className="empty">{t.noResults}</p>}
          <div className="list">
            {jobs.map((job) => (
              <article className="job" key={job.id}>
                <div>
                  <h3>{job.title[typed]}</h3>
                  <div className="meta">
                    <span>📍 {job.city[typed]}</span>
                    <span>🕒 {job.contract[typed]}</span>
                    <span>⭐ {job.experience[typed]}</span>
                    <span>{JOB_CATEGORY_LABELS[job.category][typed]}</span>
                  </div>
                  <p>{job.summary[typed]}</p>
                </div>
                <Link className="btn btn-primary" href={`/${typed}/jobs/${job.id}`}>
                  {t.apply} ←
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
