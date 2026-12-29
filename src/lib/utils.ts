import { addDays, differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';
import type { CurrencyCode, MemberRecord } from './types';

const assetUrl = (relativePath: string) =>
  `${import.meta.env.BASE_URL}${relativePath.replace(/^\/+/, '')}`;

export const GYM_IMAGES = {
  hero: assetUrl('src/assets/images/hero_gym_arena_1798541499460.jpg'),
  strengthFloor: assetUrl('src/assets/images/facility_strength_floor_1798541501846.jpg'),
  recoveryLounge: assetUrl('src/assets/images/facility_recovery_lounge_1798541500857.jpg'),
  trainerStrength: assetUrl('src/assets/images/trainer_strength_coach_1798541500678.jpg'),
  trainerConditioning: assetUrl('src/assets/images/trainer_conditioning_coach_1798541502751.jpg'),
  galleryAthlete: assetUrl('src/assets/images/gallery_athlete_training_1798541503857.jpg'),
} as const;

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function currentTimeLabel(): string {
  return format(new Date(), 'hh:mm a');
}

export function calculateExpiryDate(startDateISO: string, durationDays: number): string {
  const parsed = parseISO(startDateISO);
  const base = isValid(parsed) ? parsed : new Date();
  return format(addDays(base, Math.max(1, durationDays)), 'yyyy-MM-dd');
}

export function getDaysRemaining(dateISO: string): number {
  if (!dateISO) return 0;
  const parsed = parseISO(dateISO);
  if (!isValid(parsed)) return 0;
  return differenceInCalendarDays(parsed, new Date());
}

export type DueBucket = 'overdue' | 'due_today' | 'due_soon' | 'upcoming';

export function getDueBucket(dueDateISO: string, reminderDaysBefore = 2): DueBucket {
  const days = getDaysRemaining(dueDateISO);
  if (days < 0) return 'overdue';
  if (days === 0) return 'due_today';
  if (days <= reminderDaysBefore) return 'due_soon';
  return 'upcoming';
}

export function formatDateShort(dateISO?: string): string {
  if (!dateISO) return '—';
  const parsed = parseISO(dateISO);
  if (!isValid(parsed)) return dateISO;
  return format(parsed, 'dd MMM yyyy');
}

const CURRENCY_MAP: Record<CurrencyCode, { locale: string; symbol: string }> = {
  INR: { locale: 'en-IN', symbol: '₹' },
  USD: { locale: 'en-US', symbol: '$' },
  EUR: { locale: 'de-DE', symbol: '€' },
  GBP: { locale: 'en-GB', symbol: '£' },
};

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const meta = CURRENCY_MAP[currency] || CURRENCY_MAP.INR;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(safe);
  } catch {
    return `${meta.symbol}${safe.toLocaleString()}`;
  }
}

export function generateMembershipCode(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear().toString().slice(-2);
  return `IH-${year}-${suffix}`;
}

export function generateReceiptNumber(): string {
  const stamp = Date.now().toString().slice(-5);
  const rand = Math.floor(100 + Math.random() * 900);
  return `RCP-${stamp}-${rand}`;
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number | undefined | null)[][]): void {
  const escapeCell = (cell: string | number | undefined | null) => {
    let str = cell == null ? '' : String(cell);
    // Neutralize formula injection in spreadsheet apps (Excel/Sheets)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    const escaped = str.replace(/"/g, '""');
    return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getMemberProgressPercent(member: Pick<MemberRecord, 'startDate' | 'expiryDate'>): number {
  const start = parseISO(member.startDate);
  const end = parseISO(member.expiryDate);
  if (!isValid(start) || !isValid(end)) return 0;
  const total = Math.max(1, differenceInCalendarDays(end, start));
  const elapsed = differenceInCalendarDays(new Date(), start);
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
}
