import type { Locale } from "@click26/shared";

/** Temporary seed data. Replaced by a Supabase query once the jobs table is wired up. */
export type Job = {
  id: string;
  department: "engineering" | "design" | "operations" | "sales";
  title: Record<Locale, string>;
  city: Record<Locale, string>;
  type: Record<Locale, string>;
  postedDays: number;
};

export const DEPARTMENT_LABELS: Record<Job["department"], Record<Locale, string>> = {
  engineering: { ar: "الهندسة", fr: "Ingénierie" },
  design: { ar: "التصميم", fr: "Design" },
  operations: { ar: "العمليات", fr: "Opérations" },
  sales: { ar: "المبيعات", fr: "Ventes" },
};

export const JOBS: Job[] = [
  { id: "1", department: "engineering", title: { ar: "مهندس واجهات أمامية", fr: "Ingénieur Front-end" }, city: { ar: "تونس", fr: "Tunis" }, type: { ar: "دوام كامل", fr: "Temps plein" }, postedDays: 2 },
  { id: "2", department: "design", title: { ar: "مصمم تجربة مستخدم", fr: "Designer UX/UI" }, city: { ar: "صفاقس", fr: "Sfax" }, type: { ar: "دوام كامل", fr: "Temps plein" }, postedDays: 5 },
  { id: "3", department: "operations", title: { ar: "منسق عمليات", fr: "Coordinateur des opérations" }, city: { ar: "تونس", fr: "Tunis" }, type: { ar: "دوام جزئي", fr: "Temps partiel" }, postedDays: 9 },
  { id: "4", department: "sales", title: { ar: "ممثل مبيعات", fr: "Commercial" }, city: { ar: "سوسة", fr: "Sousse" }, type: { ar: "دوام كامل", fr: "Temps plein" }, postedDays: 12 },
];
