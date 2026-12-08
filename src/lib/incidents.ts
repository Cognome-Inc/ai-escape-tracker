import { getCollection, type CollectionEntry } from 'astro:content';
import { chartDate } from './dates';

export type Incident = CollectionEntry<'incidents'>;

export const STATUSES = ['Escaped', 'Reported', 'Disputed', 'Borderline'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_MEANING: Record<Status, string> = {
  Escaped: 'Confirmed by a primary source or at least two independent credible sources.',
  Reported: 'A credible report that is not confirmed yet.',
  Disputed: 'The company or other credible sources challenge the account.',
  Borderline: 'The event is documented, but whether it meets the definition of an escape is open to debate.',
};

export const REPO_URL = 'https://github.com/Cognome-Inc/ai-escape-tracker';
export const SITE_URL = 'https://www.cognome.com/ai-escape-tracker/';

/**
 * The address the site is served at today. Share links and preview tags
 * (og:url, og:image, canonical) use it, so LinkedIn can read the page. SITE_URL
 * returns 404 until the www.cognome.com proxy is live. The deploy and preview
 * workflows set PUBLIC_SITE_URL. Without it (a local build), it is SITE_URL.
 */
export const LIVE_URL = (import.meta.env.PUBLIC_SITE_URL || SITE_URL).replace(/\/?$/, '/');

/**
 * All published incidents, newest first, in the chart's order: by the date that
 * places each dot (chartDate in dates.ts), the exact reverse of the staircase
 * order in layoutChart. Year-only incidents sort by date_reported, as on the chart.
 */
export async function getIncidents(): Promise<Incident[]> {
  const all = await getCollection('incidents');
  const key = (i: Incident) => chartDate(i.data.date_occurred, i.data.date_reported);
  return all.sort((a, b) => key(b).localeCompare(key(a)) || b.id.localeCompare(a.id));
}

export function incidentPath(base: string, id: string): string {
  return `${base.replace(/\/$/, '')}/incidents/${id}/`;
}
