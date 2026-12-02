import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/fr';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

function toDate(value: string | Date | null | undefined): Dayjs | null {
  if (!value) return null;
  const date = dayjs(value).locale('fr');
  return date.isValid() ? date : null;
}

function format(date: Dayjs, pattern: string): string {
  return date.format(pattern);
}

/** "12 mars 2025" */
export function formatDate(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'D MMM YYYY') : '—';
}

/** "12 mars 2025, 14:30" */
export function formatDateTime(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'D MMM YYYY, HH:mm') : '—';
}

/** "12/03/2025" */
export function formatDateShort(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'DD/MM/YYYY') : '—';
}

/** "ven. 28 nov." */
export function formatWeekday(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'ddd D MMM') : '—';
}

/** "12/03" — compact axis label. */
export function formatDayMonth(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? format(date, 'DD/MM') : '—';
}

/** "il y a 3 jours" / "dans 2 jours" */
export function formatRelative(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';
  return date.fromNow();
}

/** Cents → "12,50 €" */
export function formatMoney(cents: number | null | undefined): string {
  const value = (cents ?? 0) / 100;
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
}

/** Number of whole days between two dates (inclusive of partial days → ceil). */
export function daysBetween(start: string | Date, end: string | Date): number {
  const a = toDate(start);
  const b = toDate(end);
  if (!a || !b) return 0;
  return Math.max(1, Math.ceil(b.diff(a) / 86_400_000));
}

/** Initials for an avatar, e.g. "Jean Dupont" → "JD". */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
