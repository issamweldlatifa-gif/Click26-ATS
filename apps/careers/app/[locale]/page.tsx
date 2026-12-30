import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, getHeroSettings, listPublishedJobs, type PublicJob } from "@click26/db";
import { getCopy, isLocale, type Locale } from "@click26/shared";

export const dynamic = "force-dynamic";

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ dept?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const { dept = "" } = await searchParams;

  let jobs: PublicJob[] = [];
  let hero: { title?: string; subtitle?: string; image_url?: string } = {};
  let unavailable = false;
  try {
    const supabase = createPublicClient();
    [jobs, hero] = await Promise.all([listPublishedJobs(supabase), getHeroSettings(supabase)]);
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
    unavailable = true;
  }

  const departments = Array.from(
    new Map(jobs.filter((j) => j.department_id).map((j) => [j.department_id as string, j.department_name ?? ""])).entries(),
  );
  const visible: PublicJob[] = jobs.filter((j) => !dept || j.department_id === dept);
  const heroTitle = hero.title || t.heroTitle;
  const heroSubtitle = hero.subtitle || t.heroSubtitle;
  const heroImage = hero.image_url || "/hero.jpeg";

  return (
    <>
      <section className="hero" style={{ backgroundImage: `url("${heroImage}")` }}>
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
            <h1>{heroTitle}</h1>
            <p>{heroSubtitle}</p>
          </div>
        </div>

        <div className="container highlights">
          <div className="glass">
            <Link className="btn btn-primary" href="#jobs">{t.heroCta} ↓</Link>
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
            <Link className="pill" href={`/${typed}#jobs`} aria-current={!dept}>
              {t.all} ({jobs.length})
            </Link>
            {departments.map(([id, name]) => (
              <Link key={id} className="pill" href={`/${typed}?dept=${id}#jobs`} aria-current={dept === id}>
                {name} ({jobs.filter((j) => j.department_id === id).length})
              </Link>
            ))}
          </div>

          {unavailable && <p className="empty">{t.unavailable}</p>}
          {!unavailable && visible.length === 0 && <p className="empty">{t.noResults}</p>}
          <div className="list">
            {visible.map((job) => (
              <article className="job" key={job.id}>
                <div>
                  <h3>{job.title}</h3>
                  <div className="meta">
                    <span>📍 {job.location}</span>
                    <span>🕒 {job.employment_type}</span>
                    {job.department_name && <span>{job.department_name}</span>}
                  </div>
                  <p>{job.description}</p>
                </div>
                <Link className="btn btn-primary" href={`/${typed}/jobs/${job.slug}`}>{t.apply} ←</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
