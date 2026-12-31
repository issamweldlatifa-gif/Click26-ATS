import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, getHeroSettings } from "@click26/db";
import { getCopy, isLocale, type Locale } from "@click26/shared";
import { LangMenu } from "../../components/LangMenu";

export const dynamic = "force-dynamic";

/** Full-screen landing hero (approved reference). The CTA opens the job list page. */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const other: Locale = typed === "ar" ? "fr" : "ar";

  let hero: { title?: string; subtitle?: string; image_url?: string } = {};
  try {
    hero = await getHeroSettings(createPublicClient());
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
  }
  const heroTitle = hero.title || t.heroTitle;
  const heroSubtitle = hero.subtitle || t.heroSubtitle;
  const heroImage = hero.image_url || "/hero.jpeg";

  return (
    <section className="hero-screen" style={{ backgroundImage: `url("${heroImage}")` }}>
      <header className="hero-top">
        <Link href={`/${typed}`} className="hero-logo" aria-label="Click26">
          <img src="/logo-dark.png" alt="Click26" />
        </Link>
        <LangMenu current={typed} tone="dark" hrefFor={(l) => `/${l}`} />
      </header>

      <div className="hero-foot">
        <h1>{heroTitle}</h1>
        <p>{heroSubtitle}</p>
        <p className="hero-desc">{t.heroDescription}</p>
        <Link className="hero-cta" href={`/${typed}/jobs`}>
          <span>{t.heroCta}</span>
          <svg className="hero-cta-arrow" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
