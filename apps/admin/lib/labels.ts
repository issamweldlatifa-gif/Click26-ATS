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
