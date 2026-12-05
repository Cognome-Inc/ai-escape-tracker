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

/** "March 27, 2026" from "2026-03-27". */
function dayText(date: string): string {
  const [y, m, d] = date.split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

export interface DateSource {
  publisher: string;
  date: string;
  primary: boolean;
}

export interface CountingInput {
  date_occurred: string;
  date_reported: string;
  date_occurred_label?: string | undefined;
  /** Company name as shown on the site, for example "Anthropic". */
  company: string;
  sources: DateSource[];
}

/**
 * The date the "days since the last known escape" counter counts from
 * (METHODOLOGY.md section 5). date_occurred keeps only the precision the
 * sources give; this works out the counting date from it.
 * - Escape day known: that day.
 * - Only the month known: the 15th, or date_reported if that is earlier.
 * - Only the year known: date_reported.
 * - A date_occurred_label (a bound or a range): null. James Green decides
 *   these one by one. They do not set the counter.
 */
export function countingDate(i: CountingInput): string | null {
  if (i.date_occurred_label) return null;
  const p = precisionOf(i.date_occurred);
  if (p === 'day') return i.date_occurred;
  if (p === 'month') {
    const mid = `${i.date_occurred}-15`;
    return i.date_reported < mid ? i.date_reported : mid;
  }
  return i.date_reported;
}

/**
 * Plain words for a counting date that is not a known escape day, for the
 * panel and the incident page. Null when the escape day is known, or when a
 * date_occurred_label already says what the sources give.
 */
export function countingNote(i: CountingInput): string | null {
  const counted = countingDate(i);
  if (!counted) return null;
  const p = precisionOf(i.date_occurred);
  if (p === 'day') return null;
  if (p === 'month') {
    const [y, m] = i.date_occurred.split('-');
    const month = MONTHS[Number(m) - 1];
    const asWhat = counted === i.date_reported && counted < `${i.date_occurred}-15`
      ? `${dayText(counted).replace(/, \d{4}$/, '')}, the day it was reported`
      : `${month} 15`;
    return `${month} ${y}. The day isn't published. Counted as ${asWhat}.`;
  }
  // Year only. Name the company when its own primary source came out that day.
  const own = i.sources.some(
    (s) => s.primary && s.publisher.startsWith(i.company) && i.date_reported.startsWith(s.date),
  );
  const who = own ? `Date ${i.company} disclosed it.` : 'Date it was first reported.';
  return `${dayText(counted)}. ${who} The escape happened on or before this date.`;
}
