import Link from "next/link";
import { notFound } from "next/navigation";
import { APPLY_COPY, getCopy, isLocale, JOBS, JOB_CATEGORY_LABELS, type Locale } from "@click26/shared";
import { ApplyForm } from "./ApplyForm";

export default async function ApplyPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const job = JOBS.find((j) => j.id === id);
  if (!job) notFound();
  const typed: Locale = locale;
  const copy = APPLY_COPY[typed];
  const title = job.title[typed];
  const city = job.city[typed];
  const fullTitle = `${title} - ${city}`;

  return (
    <>
      <header className="apply-top">
        <Link className="back" href={`/${typed}#jobs`}>{copy.back} →</Link>
        <Link href={`/${typed}`} className="brand">
          <span>{getCopy(typed).tagline}</span>
          <img src="/logo.jpg" alt="Click26" />
        </Link>
      </header>
      <main className="apply-wrap">
        <article className="apply-card">
          <span className="badge">{copy.badge}</span>
          <h1>{copy.title.replace("{title}", fullTitle)}</h1>
          <p className="sub">{copy.subtitle}</p>
          <p className="cat">{JOB_CATEGORY_LABELS[job.category][typed]}</p>
          <ApplyForm copy={copy} />
        </article>
      </main>
    </>
  );
}
