// Date helpers for incident files.
// An incident date can have day, month or year precision.
// Examples: "2025-05-22" (day), "2025-05" (month), "2025" (year).

export type Precision = 'day' | 'month' | 'year';

const PARTIAL_DATE = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
const FULL_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** True when the string is a real calendar date in one of the three forms. */
export function isValidPartialDate(value: string): boolean {
  const m = PARTIAL_DATE.exec(value);
  if (!m) return false;
  const [, , month, day] = m;
  if (month !== undefined) {
    const mm = Number(month);
    if (mm < 1 || mm > 12) return false;
  }
  if (day !== undefined) {
    const d = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return false;
  }
  return true;
}

export function isValidFullDate(value: string): boolean {
  return FULL_DATE.test(value) && isValidPartialDate(value);
}

export function precisionOf(value: string): Precision {
  const parts = value.split('-').length;
  return parts === 3 ? 'day' : parts === 2 ? 'month' : 'year';
}

/** First day of the period, in UTC. */
export function periodStart(value: string): Date {
  const [y, m = '01', d = '01'] = value.split('-');
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
}

/** First day after the period, in UTC. */
export function periodEnd(value: string): Date {
  const start = periodStart(value);
  const p = precisionOf(value);
  if (p === 'day') return new Date(start.getTime() + 86_400_000);
  if (p === 'month') return new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  return new Date(Date.UTC(start.getUTCFullYear() + 1, 0, 1));
}

export function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Human-readable date that shows only the precision we know. */
export function formatDate(value: string): string {
  const [y, m, d] = value.split('-');
  if (d) return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
  if (m) return `${MONTHS[Number(m) - 1]} ${y}`;
  return y;
}
