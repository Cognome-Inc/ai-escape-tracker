// Static CSV export of every published incident, in the same order as incidents.json.
// One row per incident. Lists (statuses, sources) are joined with "; ".
// Built at build time. No server code runs in production.
import type { APIRoute } from 'astro';
import { getIncidents, SITE_URL } from '../lib/incidents';
import { companyLabel } from '../lib/chart';
import { countingDate, escapeDateText } from '../lib/dates';
import { METHODS } from '../lib/methods';

const COLUMNS = [
  'incident_id', 'title', 'url', 'ai_company', 'model', 'environment',
  'date_occurred', 'date_occurred_label', 'date_detected', 'date_detected_label', 'date_reported', 'counting_date',
  'status', 'borderline_reason', 'escape_method', 'reach', 'source_strength',
  'contained_in', 'summary', 'source_urls', 'primary_source_urls', 'last_reviewed',
] as const;

/** RFC 4180 field: quoted when it holds a comma, quote or line break. */
function field(value: unknown): string {
  const s = value === undefined || value === null ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export const GET: APIRoute = async () => {
  const incidents = await getIncidents();
  const rows = incidents.map((i) => {
    const d = i.data;
    const company = companyLabel(d.ai_company);
    const row: Record<(typeof COLUMNS)[number], unknown> = {
      incident_id: d.incident_id,
      title: d.title,
      url: `${SITE_URL}incidents/${i.id}/`,
      ai_company: company,
      model: d.model,
      environment: d.environment,
      date_occurred: d.date_occurred,
      date_occurred_label: d.date_occurred.length === 10 ? d.date_occurred_label : escapeDateText(d),
      date_detected: d.date_detected,
      date_detected_label: d.date_detected_label,
      date_reported: d.date_reported,
      counting_date: countingDate({ ...d, company }),
      status: d.status.join('; '),
      borderline_reason: d.borderline_reason,
      escape_method: METHODS[d.escape_method].label,
      reach: d.reach,
      source_strength: d.source_strength,
      contained_in: d.contained_in,
      summary: d.summary,
      source_urls: d.sources.map((s) => s.url).join('; '),
      primary_source_urls: d.sources.filter((s) => s.primary).map((s) => s.url).join('; '),
      last_reviewed: d.last_reviewed,
    };
    return COLUMNS.map((c) => field(row[c])).join(',');
  });
  // A byte order mark, so spreadsheet programs read the file as UTF-8.
  const body = '﻿' + [COLUMNS.join(','), ...rows].join('\r\n') + '\r\n';
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
