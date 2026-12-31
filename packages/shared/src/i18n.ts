import type { Locale } from "./locales";

export const COPY = {
  ar: {
    tagline: "بوابة الوظائف والشراكات",
    nav: { home: "الرئيسية", about: "عن Click26", points: "نقاط الاستلام", jobs: "الوظائف المتاحة" },
    track: "تتبع طلبك",
    contact: "تواصل معنا",
    heroBadge: "بوابة التوظيف · المنستير",
    heroTitle: "انضم إلى فريق Click26",
    heroSubtitle: "مستقبل التجارة الإلكترونية واللوجستيك في تونس.",
    heroCta: "تصفح الوظائف المتاحة",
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
    heroBadge: "Portail emploi · Monastir",
    heroTitle: "Rejoignez l'équipe Click26",
    heroSubtitle: "L'avenir du e-commerce et de la logistique en Tunisie.",
    heroCta: "Parcourir les postes disponibles",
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
