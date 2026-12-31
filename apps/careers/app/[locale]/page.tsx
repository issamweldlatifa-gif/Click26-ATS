import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient, getHeroSettings } from "@click26/db";
import { getCopy, isLocale, type Locale } from "@click26/shared";

export const dynamic = "force-dynamic";

/** Full-screen landing hero. The CTA opens the job list page. */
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
        <Link className="lang-switch" href={`/${other}`} lang={other}>
          {other === "fr" ? "Français" : "العربية"}
        </Link>
        <Link href={`/${typed}`} className="logo-chip" aria-label="Click26">
          <img src="/logo.jpg" alt="Click26" />
        </Link>
        <span className="hero-badge">{t.heroBadge}</span>
      </header>

      <div className="hero-foot">
        <h1>{heroTitle}</h1>
        <p>{heroSubtitle}</p>
        <Link className="hero-cta" href={`/${typed}/jobs`}>
          {t.heroCta} <span aria-hidden="true">←</span>
        </Link>
      </div>
    </section>
  );
}
