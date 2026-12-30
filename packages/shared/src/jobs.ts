import type { Locale } from "./locales";

/** Seed data for the careers site. Replace with Supabase `jobs` once wired. */
export type JobCategory = "logistics" | "management" | "tech_support";

export type Job = {
  id: string;
  category: JobCategory;
  title: Record<Locale, string>;
  city: Record<Locale, string>;
  contract: Record<Locale, string>;
  experience: Record<Locale, string>;
  summary: Record<Locale, string>;
  postedDays: number;
};

export const JOB_CATEGORY_LABELS: Record<JobCategory, Record<Locale, string>> = {
  logistics: { ar: "اللوجستيك ونقاط الاستلام", fr: "Logistique & points relais" },
  management: { ar: "الإدارة والتسيير", fr: "Management & gestion" },
  tech_support: { ar: "التقنية والدعم", fr: "Tech & support" },
};

export const JOBS: Job[] = [
  {
    id: "gerant",
    category: "management",
    title: { ar: "وكيل / مسير شركة (Gérant)", fr: "Gérant de société" },
    city: { ar: "المنستير", fr: "Monastir" },
    contract: { ar: "دوام كامل", fr: "Temps plein" },
    experience: { ar: "خبرة 5 سنوات+", fr: "5 ans+ d'expérience" },
    summary: {
      ar: "الإشراف على العمليات اليومية والإدارية والمالية للفرع، وتنسيق شبكة نقاط الاستلام (Point Relais)، وتحمل المسؤولية الإدارية والقانونية.",
      fr: "Supervision des opérations quotidiennes, administratives et financières, coordination du réseau de points relais et responsabilité administrative et juridique.",
    },
    postedDays: 2,
  },
  {
    id: "point-relais",
    category: "logistics",
    title: { ar: "منسق نقاط استلام (Point Relais)", fr: "Coordinateur points relais" },
    city: { ar: "المنستير", fr: "Monastir" },
    contract: { ar: "دوام كامل", fr: "Temps plein" },
    experience: { ar: "خبرة سنة+", fr: "1 an+ d'expérience" },
    summary: {
      ar: "متابعة وتوسيع شبكة المحلات الشريكة، تدريب الشركاء على نظام Click26، ومراقبة جودة الخدمة وحل الإشكالات.",
      fr: "Suivi et développement du réseau de partenaires, formation sur le système Click26 et contrôle de la qualité de service.",
    },
    postedDays: 5,
  },
  {
    id: "logistique",
    category: "logistics",
    title: { ar: "مسؤول لوجستيك ومخزون", fr: "Responsable logistique & stock" },
    city: { ar: "المنستير", fr: "Monastir" },
    contract: { ar: "دوام كامل", fr: "Temps plein" },
    experience: { ar: "خبرة سنتين+", fr: "2 ans+ d'expérience" },
    summary: {
      ar: "إدارة حركة الشحنات الواردة والصادرة، تنظيم المستودع ومتابعة المخزون رقمياً، وتنسيق مسارات التوزيع اليومية.",
      fr: "Gestion des flux entrants et sortants, organisation de l'entrepôt, suivi numérique du stock et planification des tournées.",
    },
    postedDays: 9,
  },
  {
    id: "support",
    category: "tech_support",
    title: { ar: "خدمة حرفاء ودعم العمليات", fr: "Support client & opérations" },
    city: { ar: "المنستير", fr: "Monastir" },
    contract: { ar: "دوام كامل", fr: "Temps plein" },
    experience: { ar: "خبرة سنة+", fr: "1 an+ d'expérience" },
    summary: {
      ar: "متابعة استفسارات المترشحين والشركاء والتنسيق مع فريق التوصيل، وضمان سرعة الاستجابة لطلبات نقاط الاستلام.",
      fr: "Traitement des demandes des clients et partenaires, coordination avec l'équipe de livraison et réactivité.",
    },
    postedDays: 12,
  },
];
