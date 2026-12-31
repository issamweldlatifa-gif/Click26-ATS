import Link from "next/link";
import { notFound } from "next/navigation";
import { getCopy, isLocale, type Locale } from "@click26/shared";
import { SiteFooter } from "../../../components/SiteFooter";
import { TopBar } from "../../../components/TopBar";

export const revalidate = 86400; // static text, cached one day

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const p = t.privacy;

  return (
    <>
      <TopBar locale={typed} hrefFor={(l) => `/${l}/privacy`} />
      <main className="content-page">
        <article className="container job-detail">
          <Link className="back-link" href={`/${typed}`}>{p.back}</Link>
          <h1>{p.title}</h1>
          <p className="job-text">{p.intro}</p>
          {p.sections.map((sec) => (
            <section key={sec.h}>
              <h2>{sec.h}</h2>
              <p className="job-text">{sec.p}</p>
            </section>
          ))}
        </article>
      </main>
      <SiteFooter locale={typed} />
    </>
  );
}
