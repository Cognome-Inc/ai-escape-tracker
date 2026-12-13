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

/**
 * The date that places an incident on the chart, "YYYY-MM-DD". The dot sits in
 * this date's month, and this date orders the dots inside a company's staircase.
 * The list uses the same date, so it reads in the chart's order.
 * - Day known: that day.
 * - Only the month known: the 15th of that month.
 * - Only the year known: date_reported.
 */
export function chartDate(dateOccurred: string, dateReported: string): string {
  const p = precisionOf(dateOccurred);
  if (p === 'day') return dateOccurred;
  if (p === 'month') return `${dateOccurred}-15`;
  return dateReported;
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

/**
 * The escape date as the site shows it everywhere: the incident page,
 * the chart, the hover card, the panel, the list, the CSV and the RSS feed.
 * - A label (a bound or a range): the label.
 * - Escape day known: "May 22, 2026".
 * - Only the month known: "January 2026".
 * - Only the year known: "On or before October 9, 2026", the disclosure date.
 */
export function escapeDateText(i: { date_occurred: string; date_reported: string; date_occurred_label?: string | undefined }): string {
  if (i.date_occurred_label) return i.date_occurred_label;
  if (precisionOf(i.date_occurred) === 'year') return `On or before ${dayText(i.date_reported)}`;
  return formatDate(i.date_occurred);
}

/** "March 27, 2026" from "2026-03-27". */
function dayText(date: string): string {
  const [y, m, d] = date.split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

export interface DateSource {
  publisher: string;
  date?: string | undefined;
  primary: boolean;
}

export interface CountingInput {
  date_occurred: string;
  date_reported: string;
  date_occurred_label?: string | undefined;
  /** How the escape date was worked out, shown in brackets after the date. */
  date_occurred_basis?: string | undefined;
  /** Company name as shown on the site, for example "Anthropic". */
  company: string;
  sources: DateSource[];
}

/** The last day of a range label such as "July 25 to 28, 2026" or "July 30 to August 2, 2026". */
function rangeEnd(label: string): string | null {
  const names = MONTHS.join('|');
  const m = new RegExp(`^(${names}) (\\d{1,2}) to (?:(${names}) )?(\\d{1,2}), (\\d{4})$`).exec(label);
  if (!m) return null;
  const [, , , toMonth, toDay, year] = m;
  const month = MONTHS.indexOf(toMonth ?? m[1]) + 1;
  const date = `${year}-${String(month).padStart(2, '0')}-${toDay.padStart(2, '0')}`;
  return isValidFullDate(date) ? date : null;
}

/** A bound label such as "April 2026 or later". */
const isBound = (label: string) => / or later$/.test(label);

/**
 * The date the "days since the last known escape" counter counts from
 * (METHODOLOGY.md section 5). date_occurred keeps only the precision the
 * sources give; this works out the counting date from it.
 * - Escape day known: that day.
 * - Only the month known: the 15th, or date_reported if that is earlier.
 * - Only the year known: date_reported.
 * - A bound label ("April 2026 or later"): date_reported.
 * - A range label ("July 25 to 28, 2026"): the last day of the range.
 * Null only for a label that is neither. The schema rejects that.
 */
export function countingDate(i: CountingInput): string | null {
  const label = i.date_occurred_label;
  if (label) return isBound(label) ? i.date_reported : rangeEnd(label);
  const p = precisionOf(i.date_occurred);
  if (p === 'day') return i.date_occurred;
  if (p === 'month') {
    const mid = `${i.date_occurred}-15`;
    return i.date_reported < mid ? i.date_reported : mid;
  }
  return i.date_reported;
}

/** True when the company's own primary source came out on date_reported. */
function companyDisclosed(i: CountingInput): boolean {
  return i.sources.some((s) => s.primary && s.publisher.startsWith(i.company) && !!s.date && i.date_reported.startsWith(s.date));
}

/** "July 28" from "2026-07-28". */
const monthDay = (date: string) => dayText(date).replace(/, \d{4}$/, '');

/**
 * Plain words for a counting date that is not a known escape day, for the
 * panel and the incident page. Null when the escape day is known.
 */
export function countingNote(i: CountingInput): string | null {
  const counted = countingDate(i);
  if (!counted) return null;
  const label = i.date_occurred_label && i.date_occurred_basis ? `${i.date_occurred_label} (${i.date_occurred_basis})` : i.date_occurred_label;
  if (label && isBound(i.date_occurred_label!)) {
    const who = companyDisclosed(i) ? `the date ${i.company} disclosed it` : 'the date it was first reported';
    return `${label}. Counted from ${dayText(counted)}, ${who}.`;
  }
  if (label) return `${label}. Counted as ${monthDay(counted)}.`;
  const p = precisionOf(i.date_occurred);
  if (p === 'day') return null;
  if (p === 'month') {
    const [y, m] = i.date_occurred.split('-');
    const month = MONTHS[Number(m) - 1];
    const asWhat = counted < `${i.date_occurred}-15` ? `${monthDay(counted)}, the day it was reported` : `${month} 15`;
    return `${month} ${y}. The day isn't published. Counted as ${asWhat}.`;
  }
  const who = companyDisclosed(i) ? `the date ${i.company} disclosed it` : 'the date it was first reported';
  return `On or before ${dayText(counted)}, ${who}.`;
}
