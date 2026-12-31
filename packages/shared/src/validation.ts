export const CV_MAX_BYTES = 5 * 1024 * 1024; // matches the `cvs` bucket limit
export const CV_MIME_TYPES = ["application/pdf"] as const;

export function isAcceptableCv(file: { size: number; type: string }): boolean {
  return file.size > 0 && file.size <= CV_MAX_BYTES && (CV_MIME_TYPES as readonly string[]).includes(file.type);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** Accepts Tunisian-style and international numbers, digits, spaces, +, -. */
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[\s()-]/g, "");
  return /^\+?\d{8,15}$/.test(digits);
}
