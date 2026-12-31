import Link from "next/link";
import { notFound } from "next/navigation";
import { createCachedPublicClient, listPublishedJobs, type PublicJob } from "@click26/db";
import { getCopy, isLocale, type Locale } from "@click26/shared";
import { SiteFooter } from "../../../components/SiteFooter";
import { TopBar, ChevronsArrow } from "../../../components/TopBar";

// Cached for 60s: repeat visits are served from the cache instead of re-reading Supabase.
export const revalidate = 60;

export default async function JobsPage({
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
  let unavailable = false;
  try {
    jobs = await listPublishedJobs(createCachedPublicClient(60));
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
    unavailable = true;
  }

  const departments = Array.from(
    new Map(jobs.filter((j) => j.department_id).map((j) => [j.department_id as string, j.department_name ?? ""])).entries(),
  );
  const visible: PublicJob[] = jobs.filter((j) => !dept || j.department_id === dept);

  return (
    <>
      <TopBar locale={typed} hrefFor={(l) => `/${l}/jobs`} />
      <section className="jobs-page" id="jobs">
        <div className="container">
          <h1 className="jobs-title">{t.jobsTitle}</h1>
          <p className="sub">{t.jobsSubtitle}</p>

          <div className="pills">
            <Link className="pill" href={`/${typed}/jobs#jobs`} aria-current={!dept}>
              {t.all} ({jobs.length})
            </Link>
            {departments.map(([id, name]) => (
              <Link key={id} className="pill" href={`/${typed}/jobs?dept=${id}#jobs`} aria-current={dept === id}>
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
                  <h2 className="job-title">{job.title}</h2>
                  <div className="meta">
                    <span>{job.location}</span>
                    <span>{job.employment_type}</span>
                    {job.department_name && <span>{job.department_name}</span>}
                  </div>
                  <p>{job.description}</p>
                </div>
                <Link className="btn-blue" href={`/${typed}/jobs/${job.slug}`}>
                  <span>{t.viewJob}</span>
                  <ChevronsArrow />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter locale={typed} />
    </>
  );
}
