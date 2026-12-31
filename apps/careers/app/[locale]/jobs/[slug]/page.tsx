import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, getPublishedJobBySlug } from "@click26/db";
import { APPLY_COPY, getCopy, isLocale, type Locale } from "@click26/shared";
import { ApplyForm } from "./ApplyForm";
import { SiteFooter } from "../../../../components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function ApplyPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const copy = APPLY_COPY[typed];

  let job: Awaited<ReturnType<typeof getPublishedJobBySlug>> = null;
  try {
    job = await getPublishedJobBySlug(createPublicClient(), slug);
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
    return (
      <main className="apply-wrap">
        <p className="empty">{getCopy(typed).unavailable}</p>
      </main>
    );
  }
  if (!job) notFound();

  const fullTitle = `${job.title} - ${job.location}`;

  return (
    <>
      <header className="apply-top">
        <Link className="back" href={`/${typed}/jobs`}>{copy.back} →</Link>
        <div className="apply-top-end">
          <Link className="lang-switch" href={`/${typed === "ar" ? "fr" : "ar"}/jobs/${job.slug}`} lang={typed === "ar" ? "fr" : "ar"}>
            {typed === "ar" ? "Français" : "العربية"}
          </Link>
          <Link href={`/${typed}`} className="brand">
            <span>{getCopy(typed).tagline}</span>
            <img src="/logo-light.png" alt="Click26" className="brand-logo" />
          </Link>
        </div>
      </header>
      <main className="apply-wrap">
        <article className="apply-card">
          <span className="badge">{copy.badge}</span>
          <h1>{copy.title.replace("{title}", fullTitle)}</h1>
          <p className="sub">{copy.subtitle}</p>
          <p className="cat">{job.employment_type}</p>
          <ApplyForm
            locale={typed}
            copy={copy}
            jobId={job.id}
            questions={job.form_schema}
          />
        </article>
      </main>
      <SiteFooter locale={typed} />
    </>
  );
}
