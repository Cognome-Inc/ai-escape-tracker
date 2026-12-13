// The changelog: every change to the site's incidents and rules, with the date.
// The data lives in src/data/changelog.json. The RSS feed, the changelog page and
// the "Updated" line read it. The build fails if it disagrees with the incidents.
//
// Entry types:
//   launched     { date, change, ids, note? }   the incidents the site launched with
//   added        { date, change, id }
//   updated      { date, change, id, note }
//   removed      { date, change, id, title, note }   the ID is retired for good
//   methodology  { date, change, note }          a change to the rules in METHODOLOGY.md
import changelog from '../data/changelog.json';
import { isValidFullDate, todayUTC } from './dates';
import type { Incident } from './incidents';

export type ChangeKind = 'launched' | 'added' | 'updated' | 'removed' | 'methodology';
export const CHANGE_KINDS: ChangeKind[] = ['launched', 'added', 'updated', 'removed', 'methodology'];
export const CHANGE_LABEL: Record<ChangeKind, string> = {
  launched: 'Launched', added: 'Added', updated: 'Updated', removed: 'Removed', methodology: 'Methodology',
};

export interface ChangeEntry {
  date: string;
  change: ChangeKind;
  id?: string;
  ids?: string[];
  title?: string;
  note?: string;
}

export interface Change extends ChangeEntry {
  /** The published incident, for added and updated entries. */
  incident?: Incident;
  /** The published incidents, for the launched entry (removed ones left out). */
  incidents?: Incident[];
}

/** Every incident ID a change touches. */
/** The title a removed incident had, from its "removed" entry. */
export const removedTitle = (id: string): string | undefined =>
  (changelog as ChangeEntry[]).find((e) => e.change === 'removed' && e.id === id)?.title;

export const changeIds = (c: ChangeEntry): string[] => c.ids ?? (c.id ? [c.id] : []);

/** IDs that were removed. They are retired: no incident may use them again. */
export function retiredIds(): Set<string> {
  return new Set((changelog as ChangeEntry[]).filter((e) => e.change === 'removed').map((e) => e.id!));
}

/**
 * Every change, newest first, with its incidents. Throws (and so fails the build)
 * when an entry is malformed, names an unknown ID, reuses a retired ID, or an
 * incident is not added exactly once (by the launch or an "added" entry).
 */
export function getChanges(incidents: Incident[]): Change[] {
  const byId = new Map(incidents.map((i) => [i.data.incident_id, i]));
  const retired = retiredIds();
  const added = new Map<string, number>();
  const addedOn = new Map<string, string>();
  const today = todayUTC();
  const out: Change[] = (changelog as ChangeEntry[]).map((e, n) => {
    const where = `src/data/changelog.json entry ${n + 1}`;
    if (!isValidFullDate(e.date) || e.date > today) throw new Error(`${where}: date must be a real "YYYY-MM-DD" date, not in the future.`);
    if (!CHANGE_KINDS.includes(e.change)) throw new Error(`${where}: change must be one of ${CHANGE_KINDS.join(', ')}.`);
    const known = (id: string) => {
      if (byId.has(id)) return;
      if (!retired.has(id)) throw new Error(`${where}: no published incident has the ID ${id}.`);
    };
    const count = (id: string) => {
      added.set(id, (added.get(id) ?? 0) + 1);
      addedOn.set(id, e.date);
    };
    switch (e.change) {
      case 'launched':
        if (!Array.isArray(e.ids) || !e.ids.length || e.id) throw new Error(`${where}: a "launched" entry needs "ids", the incidents the site launched with.`);
        e.ids.forEach((id) => { known(id); count(id); });
        return { ...e, incidents: e.ids.map((id) => byId.get(id)).filter((i): i is Incident => !!i) };
      case 'added':
      case 'updated':
        if (!e.id || e.ids) throw new Error(`${where}: an "${e.change}" entry needs one "id".`);
        if (e.change === 'updated' && !e.note) throw new Error(`${where}: an "updated" entry needs a note that says what changed.`);
        known(e.id);
        if (e.change === 'added') count(e.id);
        return { ...e, incident: byId.get(e.id) };
      case 'removed':
        if (!e.id || !e.title || !e.note) throw new Error(`${where}: a "removed" entry needs "id", "title" (the incident's title) and a "note" with the reason.`);
        if (byId.has(e.id)) throw new Error(`${where}: ${e.id} was removed and its ID is retired, but a published incident still uses it. Never reuse a removed ID.`);
        return { ...e };
      case 'methodology':
        if (!e.note || e.id || e.ids) throw new Error(`${where}: a "methodology" entry needs a "note" and no incident ID.`);
        return { ...e };
    }
  });
  for (const i of incidents) {
    const n = added.get(i.data.incident_id) ?? 0;
    if (n !== 1) throw new Error(`src/data/changelog.json: ${i.data.incident_id} (${i.id}) must be added exactly once, by the launch entry or an "added" entry, not ${n} times.`);
  }
  for (const c of out) {
    if (c.change === 'removed' && !addedOn.has(c.id!)) throw new Error(`src/data/changelog.json: ${c.id} is removed but was never added.`);
    if ((c.change === 'updated' || c.change === 'removed') && c.date < (addedOn.get(c.id!) ?? '')) throw new Error(`src/data/changelog.json: ${c.id} is ${c.change} before it was added.`);
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/** The date of the most recent change: the site's "Updated" date. */
export function lastUpdated(changes: Change[]): string | null {
  return changes[0]?.date ?? null;
}

/** The date each incident was added (by the launch or an "added" entry), by incident_id. */
export function addedDates(changes: Change[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const c of changes) if (c.change === 'added' || c.change === 'launched') for (const id of changeIds(c)) m.set(id, c.date);
  return m;
}
