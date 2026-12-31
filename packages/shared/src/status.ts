/** Mirrors the applications_status_check constraint in the database. */
export const APPLICATION_STATUSES = [
  "new",
  "screening",
  "shortlisted",
  "interview",
  "offer",
  "hired",
  "rejected",
  "withdrawn",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** Mirrors the jobs_status_check constraint in the database. */
export const JOB_STATUSES = ["draft", "published", "closed"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

/** Mirrors the jobs_employment_type_check constraint in the database. */
export const EMPLOYMENT_TYPES = ["CDI", "CDD", "Stage", "Freelance", "Temps partiel"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

/** Mirrors the profiles_role_check constraint in the database. */
export const STAFF_ROLES = ["admin", "recruiter", "viewer"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** Arabic labels shown in the recruiter dashboard. */
export const STATUS_LABELS_AR: Record<ApplicationStatus, string> = {
  new: "جديد",
  screening: "قيد المراجعة",
  shortlisted: "مقبول مبدئياً",
  interview: "مقبول للمقابلة",
  offer: "عرض",
  hired: "مقبول نهائياً",
  rejected: "مرفوض",
  withdrawn: "منسحب",
};

/** Mirrors the interviews_status_check constraint in the database. */
export const INTERVIEW_STATUSES = ["scheduled", "done", "cancelled"] as const;
export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number];

export const INTERVIEW_STATUS_LABELS_AR: Record<InterviewStatus, string> = {
  scheduled: "مجدولة",
  done: "تمت",
  cancelled: "ملغاة",
};
