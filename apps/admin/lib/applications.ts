/** Temporary sample data for the recruiter dashboard. Replaced by Supabase queries once auth and RLS are wired. */
export type AppStatus = "review" | "interview" | "rejected" | "hired";

export type Candidate = {
  id: string;
  name: string;
  phone: string;
  jobId: "gerant" | "point-relais" | "logistique" | "support";
  jobTitle: string;
  city: string;
  years: string;
  rating: number; // 0–5
  status: AppStatus;
  color: string;
};

export const STATUS_LABELS: Record<AppStatus, string> = {
  review: "قيد المراجعة",
  interview: "مقبول للمقابلة",
  rejected: "مرفوض",
  hired: "مقبول نهائياً",
};

export const JOB_OPTIONS = [
  { id: "gerant", label: "وكيل / مسير شركة (Gérant)" },
  { id: "point-relais", label: "منسق نقاط استلام (Point Relais)" },
  { id: "logistique", label: "مسؤول لوجستيك ومخزون" },
  { id: "support", label: "خدمة حرفاء ودعم العمليات" },
] as const;

export const CANDIDATES: Candidate[] = [
  { id: "1", name: "أنيس بن حمودة", phone: "+216 98 432 ---", jobId: "gerant", jobTitle: "وكيل / مسير شركة (Gérant)", city: "المنستير (المدينة)", years: "4 سنوات (إدارة مستودعات)", rating: 4.5, status: "interview", color: "#0ea5e9" },
  { id: "2", name: "مروى الجبالي", phone: "+216 55 120 ---", jobId: "gerant", jobTitle: "وكيل / مسير شركة (Gérant)", city: "المنستير (جمّال)", years: "3 سنوات (لوجستيك)", rating: 5, status: "interview", color: "#ec4899" },
  { id: "3", name: "أحمد بن عبد الله", phone: "+216 22 789 ---", jobId: "logistique", jobTitle: "مسؤول لوجستيك ونقاط استلام", city: "المنستير (قصر هلال)", years: "سنتان", rating: 3.5, status: "review", color: "#8b5cf6" },
  { id: "4", name: "صابر بن فرج", phone: "+216 94 311 ---", jobId: "gerant", jobTitle: "وكيل / مسير شركة (Gérant)", city: "المنستير (المنستير)", years: "1 سنة", rating: 2, status: "review", color: "#14b8a6" },
  { id: "5", name: "ريم السعيدي", phone: "+216 53 774 ---", jobId: "point-relais", jobTitle: "منسق نقاط استلام (Point Relais)", city: "المنستير (المدينة)", years: "سنة", rating: 4, status: "review", color: "#f97316" },
  { id: "6", name: "يوسف الطرابلسي", phone: "+216 29 108 ---", jobId: "support", jobTitle: "خدمة حرفاء ودعم العمليات", city: "المنستير (جمّال)", years: "سنة ونصف", rating: 3, status: "rejected", color: "#64748b" },
  { id: "7", name: "كريم بن صالح", phone: "+216 97 050 ---", jobId: "logistique", jobTitle: "مسؤول لوجستيك ومخزون", city: "المنستير (المنستير)", years: "5 سنوات", rating: 4.5, status: "hired", color: "#22c55e" },
  { id: "8", name: "ليلى الحمدي", phone: "+216 26 600 ---", jobId: "point-relais", jobTitle: "منسق نقاط استلام (Point Relais)", city: "المنستير (قصر هلال)", years: "2 سنوات", rating: 4, status: "review", color: "#a855f7" },
];
