import { getCollection, type CollectionEntry } from 'astro:content';
import { periodStart } from './dates';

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
