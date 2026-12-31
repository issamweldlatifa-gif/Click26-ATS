import { STATUS_LABELS_AR, type ApplicationStatus } from "@click26/shared";

export const STATUS_LABELS = STATUS_LABELS_AR;

export const STATUS_CLASS: Record<ApplicationStatus, string> = {
  new: "review",
  screening: "review",
  shortlisted: "interview",
  interview: "interview",
  offer: "hired",
  hired: "hired",
  rejected: "rejected",
  withdrawn: "rejected",
};

export const JOB_STATUS_LABELS: Record<string, string> = {
  draft: "مسودة",
  published: "منشورة",
  closed: "مغلقة",
};

export const ANSWER_LABELS: Record<string, string> = {
  experience: "سنوات الخبرة",
  availableNow: "الإقامة والتنقل",
  hasLicense: "الأهلية القانونية",
  residence: "مكان الإقامة",
};

/** The 24 governorates of Tunisia, used by the wilaya filter. */
export const GOVERNORATES = [
  "تونس", "أريانة", "بن عروس", "منوبة", "نابل", "زغوان", "بنزرت", "باجة", "جندوبة", "الكاف",
  "سليانة", "سوسة", "المنستير", "المهدية", "صفاقس", "القيروان", "القصرين", "سيدي بوزيد", "قابس",
  "مدنين", "توزر", "قبلي", "قفصة", "تطاوين",
] as const;

export const ROLE_LABELS: Record<string, string> = {
  admin: "مدير النظام",
  recruiter: "مسيّر التوظيف",
  viewer: "مشاهدة فقط",
};
