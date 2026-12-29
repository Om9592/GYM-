import { FIELD_LIMITS } from './types';

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeId(value: string): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= FIELD_LIMITS.emailMax && FIELD_LIMITS.emailPattern.test(trimmed);
}

export function isValidSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > FIELD_LIMITS.urlMax) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateBenefits(raw: string[]): string[] {
  return raw
    .map((item) => item.trim().slice(0, FIELD_LIMITS.benefitItemMax))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.benefitsMaxCount);
}
