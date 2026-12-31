import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, getPublishedJobBySlug } from "@click26/db";
import { APPLY_COPY, getCopy, isLocale, type Locale } from "@click26/shared";
import { ApplyForm } from "./ApplyForm";
import { SiteFooter } from "../../../../../components/SiteFooter";
import { TopBar } from "../../../../../components/TopBar";

export const dynamic = "force-dynamic";

/** Application page: job summary header, then the form as cards. */
export default async function ApplyPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const copy = APPLY_COPY[typed];
  const t = getCopy(typed);

  let job: Awaited<ReturnType<typeof getPublishedJobBySlug>> = null;
  try {
    job = await getPublishedJobBySlug(createPublicClient(), slug);
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
    return (
      <>
        <TopBar locale={typed} hrefFor={(l) => `/${l}/jobs/${slug}/apply`} />
        <main className="content-page">
          <div className="container apply-container">
            <p className="empty">{t.unavailable}</p>
          </div>
        </main>
      </>
    );
  }
  if (!job) notFound();

  const fullTitle = `${job.title} - ${job.location}`;
  const meta = [job.location, job.employment_type, job.department_name].filter(Boolean).join(" · ");

  return (
    <>
      <TopBar locale={typed} hrefFor={(l) => `/${l}/jobs/${slug}/apply`} />
      <main className="content-page">
        <div className="container apply-container">
          <Link className="back-link" href={`/${typed}/jobs/${slug}`}>{t.backToJob}</Link>
          <header className="apply-head">
            <span className="apply-badge">{copy.badge}</span>
            <h1>{copy.title.replace("{title}", fullTitle)}</h1>
            <p className="apply-meta">{meta}</p>
            <p className="sub">{copy.subtitle}</p>
          </header>
          <ApplyForm locale={typed} copy={copy} jobId={job.id} questions={job.form_schema} />
        </div>
      </main>
      <SiteFooter locale={typed} />
    </>
  );
}
