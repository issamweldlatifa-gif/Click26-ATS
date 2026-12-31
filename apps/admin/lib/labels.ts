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

import { APPLY_COPY, type FormQuestion } from "@click26/shared";

/**
 * Turns a stored answer value into the wording the candidate saw on the form.
 * Answers are stored as keys (e.g. "local", "1-2"); recruiters should read the Arabic label.
 */
export function answerLabel(key: string, value: string): string {
  const copy = APPLY_COPY.ar;
  const fixed: Record<string, readonly { value: string; label: string }[] | undefined> = {
    experience: copy.expOptions,
    availableNow: copy.availableOptions,
    hasLicense: copy.licenseOptions,
  };
  const builtIn = fixed[key];
  if (builtIn) return builtIn.find((o) => o.value === value)?.label ?? value;
  // Custom questions store the chosen option text itself, so the value is already readable.
  return value;
}
