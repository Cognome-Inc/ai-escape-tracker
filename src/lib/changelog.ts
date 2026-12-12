// The changelog: every incident added to or changed on the site, with the date.
// The data lives in src/data/changelog.json. The RSS feed, the changelog page and
// the "Updated" line read it. The build fails if it disagrees with the incidents.
import changelog from '../data/changelog.json';
import { isValidFullDate, todayUTC } from './dates';
import type { Incident } from './incidents';

export interface ChangeEntry {
  date: string;
  id: string;
  change: 'added' | 'updated';
  note?: string;
}

export interface Change extends ChangeEntry {
  incident: Incident;
}

/**
 * Every change, newest first, with its incident. Throws (and so fails the build)
 * when an entry is malformed, names an unknown ID, or an incident has no single
 * "added" entry.
 */
export function getChanges(incidents: Incident[]): Change[] {
  const byId = new Map(incidents.map((i) => [i.data.incident_id, i]));
  const added = new Map<string, number>();
  const today = todayUTC();
  const out = (changelog as ChangeEntry[]).map((e, n) => {
    const where = `src/data/changelog.json entry ${n + 1}`;
    if (!isValidFullDate(e.date) || e.date > today) throw new Error(`${where}: date must be a real "YYYY-MM-DD" date, not in the future.`);
    if (e.change !== 'added' && e.change !== 'updated') throw new Error(`${where}: change must be "added" or "updated".`);
    if (e.change === 'updated' && !e.note) throw new Error(`${where}: an "updated" entry needs a note that says what changed.`);
    const incident = byId.get(e.id);
    if (!incident) throw new Error(`${where}: no published incident has the ID ${e.id}.`);
    if (e.change === 'added') added.set(e.id, (added.get(e.id) ?? 0) + 1);
    return { ...e, incident };
  });
  for (const i of incidents) {
    const n = added.get(i.data.incident_id) ?? 0;
    if (n !== 1) throw new Error(`src/data/changelog.json: ${i.data.incident_id} (${i.id}) needs exactly one "added" entry, not ${n}.`);
  }
  for (const c of out) {
    const addedOn = out.find((x) => x.id === c.id && x.change === 'added')!.date;
    if (c.change === 'updated' && c.date < addedOn) throw new Error(`src/data/changelog.json: ${c.id} is updated before it was added.`);
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/** The date of the most recent change: the site's "Updated" date. */
export function lastUpdated(changes: Change[]): string | null {
  return changes[0]?.date ?? null;
}

/** The date each incident was added, by incident_id. */
export function addedDates(changes: Change[]): Map<string, string> {
  return new Map(changes.filter((c) => c.change === 'added').map((c) => [c.id, c.date]));
}
