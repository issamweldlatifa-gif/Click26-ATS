import type { ApplicationStatus, Locale } from "@click26/shared";

/** Temporary seed data. Replaced by Supabase queries once auth and RLS for recruiters are wired. */
export type Application = {
  id: string;
  reference: string;
  candidate: string;
  email: string;
  jobTitle: Record<Locale, string>;
  status: ApplicationStatus;
  appliedDays: number;
};

export const APPLICATIONS: Application[] = [
  { id: "1", reference: "CL26-0001", candidate: "أمين بن علي", email: "amine@example.tn", jobTitle: { ar: "مهندس واجهات أمامية", fr: "Ingénieur Front-end" }, status: "new", appliedDays: 0 },
  { id: "2", reference: "CL26-0002", candidate: "سارة المحمدي", email: "sara@example.tn", jobTitle: { ar: "مصمم تجربة مستخدم", fr: "Designer UX/UI" }, status: "screening", appliedDays: 1 },
  { id: "3", reference: "CL26-0003", candidate: "يوسف الطرابلسي", email: "youssef@example.tn", jobTitle: { ar: "مهندس واجهات أمامية", fr: "Ingénieur Front-end" }, status: "interview", appliedDays: 3 },
  { id: "4", reference: "CL26-0004", candidate: "ريم السعيدي", email: "rim@example.tn", jobTitle: { ar: "منسق عمليات", fr: "Coordinateur des opérations" }, status: "rejected", appliedDays: 6 },
  { id: "5", reference: "CL26-0005", candidate: "كريم بن صالح", email: "karim@example.tn", jobTitle: { ar: "ممثل مبيعات", fr: "Commercial" }, status: "offer", appliedDays: 8 },
];

export const STATUS_LABELS: Record<ApplicationStatus, Record<Locale, string>> = {
  new: { ar: "جديد", fr: "Nouveau" },
  screening: { ar: "قيد الفرز", fr: "Présélection" },
  interview: { ar: "مقابلة", fr: "Entretien" },
  offer: { ar: "عرض", fr: "Offre" },
  hired: { ar: "مقبول", fr: "Recruté" },
  rejected: { ar: "مرفوض", fr: "Refusé" },
  withdrawn: { ar: "منسحب", fr: "Retiré" },
};
