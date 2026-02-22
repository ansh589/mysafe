/** Normalize phone to digits only for consistent storage and lookup. */
export function normalizePhone(phone: string): string {
  return String(phone).replace(/\D/g, "").trim();
}

/** Key for dedupe: same person if same last 10 digits (handles 91 vs no country code). */
export function phoneDedupeKey(phone: string): string {
  const digits = normalizePhone(phone);
  if (digits.length >= 11 && digits.startsWith("91")) return digits.slice(-10);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}
