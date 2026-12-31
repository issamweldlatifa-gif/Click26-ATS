import Link from "next/link";
import { notFound } from "next/navigation";
import { createCachedPublicClient, getPublishedJobBySlug } from "@click26/db";
import { getCopy, isLocale, type Locale } from "@click26/shared";
import { SiteFooter } from "../../../../components/SiteFooter";
import { TopBar, ChevronsArrow } from "../../../../components/TopBar";

// Cached for 60s: repeat visits are served from the cache instead of re-reading Supabase.
export const revalidate = 60;

/** Job details: plain text on a white page, no cards. The yellow button opens the application form. */
export default async function JobDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);

  let job: Awaited<ReturnType<typeof getPublishedJobBySlug>> = null;
  try {
    job = await getPublishedJobBySlug(createCachedPublicClient(60), slug);
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
    return (
      <>
        <TopBar locale={typed} hrefFor={(l) => `/${l}/jobs`} />
        <main className="content-page">
          <div className="container job-detail">
            <p>{t.unavailable}</p>
          </div>
        </main>
      </>
    );
  }
  if (!job) notFound();

  const meta = [job.location, job.employment_type, job.department_name].filter(Boolean).join(" · ");

  return (
    <>
      <TopBar locale={typed} hrefFor={(l) => `/${l}/jobs/${slug}`} />
      <main className="content-page">
        <article className="container job-detail">
          <Link className="back-link" href={`/${typed}/jobs`}>{t.backToJobs}</Link>
          <h1>{job.title}</h1>
          <p className="job-meta">{meta}</p>

          <h2>{t.jobDescription}</h2>
          <p className="job-text">{job.description}</p>

          <h2>{t.jobRequirements}</h2>
          <p className="job-text">{job.requirements}</p>

          <Link className="btn-yellow" href={`/${typed}/jobs/${slug}/apply`}>
            <span>{t.fillForm}</span>
            <ChevronsArrow />
          </Link>
        </article>
      </main>
      <SiteFooter locale={typed} />
    </>
  );
}
