import { APPLY_COPY, type ApplicationStatus, type InterviewStatus } from "@click26/shared";
import { dictFor, type AdminLocale } from "./i18n";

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

export const INTERVIEW_CLASS: Record<InterviewStatus, string> = { scheduled: "review", done: "hired", cancelled: "rejected" };

export function statusLabel(locale: AdminLocale, s: string): string {
  return (dictFor(locale).statuses as Record<string, string>)[s] ?? s;
}

export function jobStatusLabel(locale: AdminLocale, s: string): string {
  return (dictFor(locale).jobStatuses as Record<string, string>)[s] ?? s;
}

export function interviewStatusLabel(locale: AdminLocale, s: string): string {
  return (dictFor(locale).interviewStatuses as Record<string, string>)[s] ?? s;
}

export function roleLabel(locale: AdminLocale, r: string): string {
  return (dictFor(locale).roles as Record<string, string>)[r] ?? r;
}

/**
 * Turns a stored answer value into the wording the candidate saw on the form.
 * Answers are stored as keys (e.g. "local", "1-2"); recruiters read the label in their language.
 */
export function answerLabel(locale: AdminLocale, key: string, value: string): string {
  const copy = APPLY_COPY[locale];
  const builtIn: Record<string, readonly { value: string; label: string }[]> = {
    experience: copy.expOptions,
    availableNow: copy.availableOptions,
    hasLicense: copy.licenseOptions,
  };
  const options = builtIn[key];
  if (options) return options.find((o) => o.value === value)?.label ?? value;
  // Custom questions store the chosen option text itself.
  return value;
}

/** The 24 governorates of Tunisia (Arabic names, as candidates type them). */
export const GOVERNORATES = [
  "تونس", "أريانة", "بن عروس", "منوبة", "نابل", "زغوان", "بنزرت", "باجة", "جندوبة", "الكاف",
  "سليانة", "سوسة", "المنستير", "المهدية", "صفاقس", "القيروان", "القصرين", "سيدي بوزيد", "قابس",
  "مدنين", "توزر", "قبلي", "قفصة", "تطاوين",
] as const;
