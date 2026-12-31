import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, getPublishedJobBySlug } from "@click26/db";
import { APPLY_COPY, getCopy, isLocale, type Locale } from "@click26/shared";
import { ApplyForm } from "./ApplyForm";
import { SiteFooter } from "../../../../../components/SiteFooter";
import { TopBar } from "../../../../../components/TopBar";

export const dynamic = "force-dynamic";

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
        <main className="apply-wrap">
          <p className="empty">{t.unavailable}</p>
        </main>
      </>
    );
  }
  if (!job) notFound();

  const fullTitle = `${job.title} - ${job.location}`;

  return (
    <>
      <TopBar locale={typed} hrefFor={(l) => `/${l}/jobs/${slug}/apply`} />
      <main className="apply-wrap">
        <article className="apply-card">
          <Link className="back-link-dark" href={`/${typed}/jobs/${slug}`}>{t.backToJob}</Link>
          <h1>{copy.title.replace("{title}", fullTitle)}</h1>
          <p className="sub">{copy.subtitle}</p>
          <p className="cat">{job.employment_type}</p>
          <ApplyForm locale={typed} copy={copy} jobId={job.id} questions={job.form_schema} />
        </article>
      </main>
      <SiteFooter locale={typed} />
    </>
  );
}
