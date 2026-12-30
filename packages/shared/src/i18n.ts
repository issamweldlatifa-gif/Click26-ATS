import type { Locale } from "./locales";

export const COPY = {
  ar: {
    tagline: "بوابة الوظائف والشراكات",
    nav: { home: "الرئيسية", about: "عن Click26", points: "نقاط الاستلام", jobs: "الوظائف المتاحة" },
    track: "تتبع طلبك",
    contact: "تواصل معنا",
    heroBadge: "الوظائف في المنستير",
    heroTitle: "شريكك الموثوق في اللوجستيك والتجارة الإلكترونية.",
    heroSubtitle: "انضم إلى فريق Click26 في المنستير وساهم في بناء مستقبل سلاسل الإمداد وتوصيل الطرود في تونس.",
    heroCta: "استكشف الوظائف",
    highlights: ["الوظائف في المنستير", "شبكة نقاط الاستلام", "إدارة المستودعات"],
    jobsBadge: "الفرص المنشورة",
    jobsTitle: "الوظائف المتاحة حالياً في المنستير",
    jobsSubtitle: "اختر التخصص المناسب وقدّم طلبك في دقيقة واحدة.",
    all: "الكل",
    apply: "ترشح الآن",
    openCount: (n: number) => `${n} وظيفة`,
    noResults: "لا توجد وظائف في هذا التخصص حالياً.",
    unavailable: "تعذّر تحميل الوظائف حالياً، حاول بعد قليل.",
    footerCopy: "© Click26 Tunisia 2026",
    footerCity: "المنستير، تونس",
  },
  fr: {
    tagline: "Portail emploi & partenariats",
    nav: { home: "Accueil", about: "À propos", points: "Points relais", jobs: "Postes" },
    track: "Suivre ma candidature",
    contact: "Nous contacter",
    heroBadge: "Postes à Monastir",
    heroTitle: "Votre partenaire fiable en logistique et e-commerce.",
    heroSubtitle: "Rejoignez l'équipe Click26 à Monastir et participez à la construction des chaînes d'approvisionnement en Tunisie.",
    heroCta: "Découvrir les postes",
    highlights: ["Postes à Monastir", "Réseau de points relais", "Gestion d'entrepôt"],
    jobsBadge: "Opportunités",
    jobsTitle: "Postes disponibles à Monastir",
    jobsSubtitle: "Choisissez votre domaine et postulez en une minute.",
    all: "Tous",
    apply: "Postuler",
    openCount: (n: number) => `${n} poste(s)`,
    noResults: "Aucun poste dans ce domaine pour le moment.",
    unavailable: "Impossible de charger les postes pour le moment, réessayez plus tard.",
    footerCopy: "© Click26 Tunisia 2026",
    footerCity: "Monastir, Tunisie",
  },
} as const satisfies Record<Locale, unknown>;

export function getCopy(locale: Locale) {
  return COPY[locale];
}
