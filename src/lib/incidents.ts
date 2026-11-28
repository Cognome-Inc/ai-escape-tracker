import { getCollection, type CollectionEntry } from 'astro:content';
import { periodEnd, periodStart, todayUTC } from './dates';

export type Incident = CollectionEntry<'incidents'>;

export const STATUSES = ['Escaped', 'Reported', 'Disputed'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_MEANING: Record<Status, string> = {
  Escaped: 'Confirmed by a primary source or at least two independent credible sources.',
  Reported: 'A credible report that is not confirmed yet.',
  Disputed: 'The company or other credible sources challenge the account.',
};

export const REPO_URL = 'https://github.com/Cognome-Inc/ai-escape-tracker';
export const SITE_URL = 'https://www.cognome.com/ai-escape-tracker/';

/** All published incidents, newest occurrence first. */
export async function getIncidents(): Promise<Incident[]> {
  const all = await getCollection('incidents');
  return all.sort((a, b) => {
    const diff = periodStart(b.data.date_occurred).getTime() - periodStart(a.data.date_occurred).getTime();
    return diff !== 0 ? diff : a.data.title.localeCompare(b.data.title);
  });
}

export function incidentPath(base: string, id: string): string {
  return `${base.replace(/\/$/, '')}/incidents/${id}/`;
}

export interface Marker {
  incident: Incident;
  /** Left edge, as a percent of the track. */
  left: number;
  /** Width, as a percent of the track. */
  width: number;
  lane: number;
}

export interface CompanyRow {
  company: string;
  incidents: Incident[];
  markers: Marker[];
  lanes: number;
}

export interface Timeline {
  startYear: number;
  endYear: number;
  years: { year: number; left: number }[];
  rows: CompanyRow[];
}

/** Gap between markers in one lane, as a percent of the track. */
const LANE_GAP = 2;

/**
 * Builds one row per AI company.
 * Markers sit at the date the incident occurred, not the date it was reported.
 */
export function buildTimeline(incidents: Incident[]): Timeline | null {
  if (incidents.length === 0) return null;

  const endYear = Number(todayUTC().slice(0, 4));
  const firstYear = Math.min(...incidents.map((i) => periodStart(i.data.date_occurred).getUTCFullYear()));
  const startYear = Math.min(firstYear, endYear);
  const domainStart = Date.UTC(startYear, 0, 1);
  const domainEnd = Date.UTC(endYear + 1, 0, 1);
  const span = domainEnd - domainStart;
  const pct = (t: number) => ((t - domainStart) / span) * 100;

  const years = [];
  for (let y = startYear; y <= endYear; y++) years.push({ year: y, left: pct(Date.UTC(y, 0, 1)) });

  const byCompany = new Map<string, Incident[]>();
  for (const i of incidents) {
    const list = byCompany.get(i.data.ai_company) ?? [];
    list.push(i);
    byCompany.set(i.data.ai_company, list);
  }

  const rows: CompanyRow[] = [...byCompany.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([company, list]) => {
      const chronological = [...list].sort(
        (a, b) => periodStart(a.data.date_occurred).getTime() - periodStart(b.data.date_occurred).getTime(),
      );
      const laneEnds: number[] = [];
      const markers = chronological.map((incident) => {
        const left = pct(periodStart(incident.data.date_occurred).getTime());
        const width = pct(periodEnd(incident.data.date_occurred).getTime()) - left;
        const visualEnd = left + Math.max(width, LANE_GAP);
        let lane = laneEnds.findIndex((end) => end <= left);
        if (lane === -1) {
          lane = laneEnds.length;
          laneEnds.push(visualEnd);
        } else {
          laneEnds[lane] = visualEnd;
        }
        return { incident, left, width, lane };
      });
      return { company, incidents: list, markers, lanes: Math.max(1, laneEnds.length) };
    });

  return { startYear, endYear, years, rows };
}
