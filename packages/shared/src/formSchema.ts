export const QUESTION_TYPES = ["text", "textarea", "radio", "select"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

/** One extra question attached to a job (stored in jobs.form_schema). */
export type FormQuestion = {
  id: string;
  label: string;
  type: QuestionType;
  required: boolean;
  options?: string[];
};

/** Accepts untrusted JSON and returns only well-formed questions. */
export function parseFormSchema(input: unknown): FormQuestion[] {
  if (!Array.isArray(input)) return [];
  const out: FormQuestion[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id.trim() : "";
    const label = typeof r.label === "string" ? r.label.trim() : "";
    if (!id || !label) continue;
    const type = (QUESTION_TYPES as readonly string[]).includes(String(r.type))
      ? (r.type as QuestionType)
      : "text";
    const options = Array.isArray(r.options)
      ? r.options.map((o) => String(o).trim()).filter(Boolean)
      : [];
    out.push({
      id,
      label,
      type,
      required: r.required === true,
      options: type === "radio" || type === "select" ? options : undefined,
    });
  }
  return out;
}

/** Turns a title into a URL slug. Falls back to a random one when the title has no Latin letters. */
export function slugify(input: string): string {
  const s = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || `job-${Math.random().toString(36).slice(2, 8)}`;
}
