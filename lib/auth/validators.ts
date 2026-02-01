/**
 * Input validators for email and phone
 */

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

// Indian phone: +91 or 0 followed by 10 digits, or just 10 digits
const PHONE_REGEX = /^(\+91|91|0)?[6-9]\d{9}$/

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim())
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\s|-/g, "")
  return PHONE_REGEX.test(cleaned)
}

export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/\s|-/g, "")
  if (cleaned.startsWith("+91")) return cleaned
  if (cleaned.startsWith("91") && cleaned.length === 12) return cleaned
  if (cleaned.startsWith("0") && cleaned.length === 11) return "91" + cleaned.slice(1)
  if (cleaned.length === 10) return "91" + cleaned
  return cleaned
}

export function getIdentifierType(identifier: string): "email" | "phone" | null {
  const trimmed = identifier.trim()
  if (isValidEmail(trimmed)) return "email"
  if (isValidPhone(trimmed)) return "phone"
  return null
}
