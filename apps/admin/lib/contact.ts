/** Digits only, with the Tunisian country code (216) added when missing. */
export function phoneDigits(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 8) d = `216${d}`;
  return d;
}

export function telHref(phone: string): string {
  return `tel:+${phoneDigits(phone)}`;
}

export function whatsappHref(phone: string): string {
  return `https://wa.me/${phoneDigits(phone)}`;
}

/** Fills {name}, {job}, ... placeholders in a message template. */
export function mailto(to: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
