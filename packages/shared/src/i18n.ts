import type { Locale } from "./locales";

export const COPY = {
  ar: {
    brandTagline: "بوابة التوظيف",
    heroTitle: "ابدأ مسيرتك مع فريقنا",
    heroSubtitle: "تصفح الوظائف المفتوحة، قدّم بسهولة، وتابع طلبك خطوة بخطوة.",
    searchPlaceholder: "المسمى الوظيفي أو الكلمة المفتاحية",
    filterTitle: "الأقسام",
    allDepartments: "كل الأقسام",
    apply: "قدّم الآن",
    openRoles: "وظيفة متاحة",
    noResults: "لا توجد وظائف تطابق بحثك حالياً.",
    stepsTitle: "كيف تقدّم؟",
    steps: ["أنشئ حسابك", "أضف سيرتك الذاتية", "اختر الوظيفة", "أرسل طلبك"],
    jobsTitle: "الوظائف المتاحة",
    search: "بحث",
    switchLocale: "Français",
  },
  fr: {
    brandTagline: "Portail de recrutement",
    heroTitle: "Commencez votre parcours avec nous",
    heroSubtitle: "Parcourez les postes ouverts, postulez facilement et suivez votre candidature étape par étape.",
    searchPlaceholder: "Intitulé du poste ou mot-clé",
    filterTitle: "Départements",
    allDepartments: "Tous les départements",
    apply: "Postuler",
    openRoles: "poste(s) disponible(s)",
    noResults: "Aucun poste ne correspond à votre recherche.",
    stepsTitle: "Comment postuler ?",
    steps: ["Créez votre compte", "Ajoutez votre CV", "Choisissez le poste", "Envoyez votre candidature"],
    jobsTitle: "Postes disponibles",
    search: "Rechercher",
    switchLocale: "العربية",
  },
} as const satisfies Record<Locale, unknown>;

export function getCopy(locale: Locale) {
  return COPY[locale];
}
