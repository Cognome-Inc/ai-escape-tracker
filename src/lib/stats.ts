// Numbers for the stats page. Every number keeps the incidents behind it,
// so the page can link each one to its incidents.
import type { Incident } from './incidents';
import { CHART_START } from './chart';
import { chartDate, precisionOf } from './dates';
import { METHOD_KEYS, METHODS } from './methods';
import { companyLabel, REACH_LABELS } from './chart';
import { COMPANY_NOT_NAMED, companyName } from './companies';

export interface Stat {
  key: string;
  label: string;
  incidents: Incident[];
}

/** Reach 4 and 5: the AI touched, took over or took something from someone else's systems. */
export const OTHERS_SYSTEMS_MIN_REACH = 4;

const DAY = 86_400_000;
const days = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

export function byCompany(incidents: Incident[]): Stat[] {
  const names = [...new Set(incidents.map((i) => i.data.ai_company))];
  return names
    .map((c) => ({ key: c, label: companyName(companyLabel(c)), incidents: incidents.filter((i) => i.data.ai_company === c) }))
    // Most escapes first; "Not named" always last.
    .sort((a, b) => (a.key === COMPANY_NOT_NAMED ? 1 : 0) - (b.key === COMPANY_NOT_NAMED ? 1 : 0) ||
      b.incidents.length - a.incidents.length || a.label.localeCompare(b.label));
}

export function byMethod(incidents: Incident[]): Stat[] {
  return METHOD_KEYS.map((k) => ({ key: k, label: METHODS[k].label, incidents: incidents.filter((i) => i.data.escape_method === k) }));
}

export function byReach(incidents: Incident[]): Stat[] {
  return [5, 4, 3, 2, 1].map((r) => ({ key: String(r), label: `${r}. ${REACH_LABELS[r]}`, incidents: incidents.filter((i) => i.data.reach === r) }));
}

export function othersSystems(incidents: Incident[]): Incident[] {
  return incidents.filter((i) => i.data.reach >= OTHERS_SYSTEMS_MIN_REACH);
}

export interface Lag { incident: Incident; days: number }

/**
 * Days from escape to disclosure, for incidents whose sources give the escape
 * day. Month-only, year-only and labelled (bound or range) dates are left out.
 */
export function disclosureLags(incidents: Incident[]): Lag[] {
  return incidents
    .filter((i) => precisionOf(i.data.date_occurred) === 'day' && !i.data.date_occurred_label)
    .map((i) => ({ incident: i, days: days(i.data.date_occurred, i.data.date_reported) }))
    .sort((a, b) => a.days - b.days);
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export interface MonthCount { month: string; incidents: Incident[] }

/**
 * Escapes per month from November 2025 (CHART_START) to the month of `today`,
 * placed by the chart's date (chartDate). Earlier incidents are left out: the
 * chart shows them on a broken axis, and they would make the rate meaningless.
 */
export function perMonth(incidents: Incident[], today: string): { months: MonthCount[]; total: number; rate: number } {
  const start = CHART_START.slice(0, 7);
  const end = today.slice(0, 7);
  const months: MonthCount[] = [];
  let [y, m] = start.split('-').map(Number);
  for (;;) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    if (key > end) break;
    months.push({ month: key, incidents: incidents.filter((i) => chartDate(i.data.date_occurred, i.data.date_reported).slice(0, 7) === key) });
    m++; if (m > 12) { m = 1; y++; }
  }
  const total = months.reduce((n, x) => n + x.incidents.length, 0);
  return { months, total, rate: months.length ? total / months.length : 0 };
}
