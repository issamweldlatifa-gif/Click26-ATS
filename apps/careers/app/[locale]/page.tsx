import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createCachedPublicClient, getHeroSettings } from "@click26/db";
import { getCopy, isLocale, type Locale } from "@click26/shared";
import { LangMenu } from "../../components/LangMenu";
import { ThemeToggle } from "../../components/ThemeToggle";
import { ChevronsArrow } from "../../components/TopBar";
import { BrandLogo } from "../../components/logo";

// Cached for 60s: repeat visits are served from the cache instead of re-reading Supabase.
export const revalidate = 60;

/** Full-screen landing hero (approved reference). The CTA opens the job list page. */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typed: Locale = locale;
  const t = getCopy(typed);
  const other: Locale = typed === "ar" ? "fr" : "ar";

  let hero: { title?: string; subtitle?: string; title_fr?: string; subtitle_fr?: string; image_url?: string } = {};
  try {
    hero = await getHeroSettings(createCachedPublicClient(60));
  } catch (err) {
    console.error("Careers: Supabase unavailable", err);
  }
  // Each language uses its own override text; empty means the built-in copy for that language.
  const heroTitle = (typed === "fr" ? hero.title_fr : hero.title) || t.heroTitle;
  const heroSubtitle = (typed === "fr" ? hero.subtitle_fr : hero.subtitle) || t.heroSubtitle;
  // Only Supabase Storage URLs over https; anything else falls back to the default image.
  const heroImage = hero.image_url && /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\//i.test(hero.image_url) ? hero.image_url : "/hero.jpeg";

  return (
    <section className="hero-screen">
      <div className="hero-img-wrap"><Image className="hero-bg-img" src={heroImage} alt="" fill priority sizes="100vw" /></div>
      <header className="hero-top">
        <Link href={`/${typed}`} className="hero-logo" aria-label="Click26">
          <BrandLogo locale={typed} />
        </Link>
        <div className="top-actions">
          <ThemeToggle label={t.themeLabel} />
          <LangMenu current={typed} hrefFor={(l) => `/${l}`} />
        </div>
      </header>

      <div className="hero-foot">
        <h1>{heroTitle}</h1>
        <p>{heroSubtitle}</p>
        <p className="hero-desc">{t.heroDescription}</p>
        <Link className="hero-cta" href={`/${typed}/jobs`}>
          <span>{t.heroCta}</span>
          <ChevronsArrow />
        </Link>
      </div>
    </section>
  );
}
