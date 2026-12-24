// What we excluded: events we looked at and did not count. The data lives in
// src/data/excluded.json. The build fails on a malformed entry.
import data from '../data/excluded.json';
import { isValidPartialDate } from './dates';

export const EXCLUDED_RULES = [
  'Simulated environment',
  'Attempt that did not get out',
  'No boundary crossed',
  'Intended path',
  'Mistake inside its own access',
  'Prompt injection or people using AI',
  'Stayed inside its own environment',
  'Not enough evidence',
] as const;
export type ExcludedRule = (typeof EXCLUDED_RULES)[number];

/**
 * Each rule's own bullet in section 4 of METHODOLOGY.md, as an anchor on
 * /methodology/. The bullets carry these ids and run in EXCLUDED_RULES order.
 */
export const ruleAnchor = (rule: ExcludedRule): string =>
  'rule-' + rule.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * The anchor of an excluded entry that was once a published incident, on
 * /excluded/: its retired ID in lower case, for example "aet-028".
 */
export const excludedAnchor = (formerId: string): string => formerId.toLowerCase();

export interface Excluded {
  title: string;
  /** The retired incident ID, when the event was published and then removed. */
  former_id?: string;
  date: string;
  /** Replaces the date text, for a range or a date that is not the date of the event, for example "Disclosed December 22, 2026". */
  date_label?: string;
  company: string;
  rule: ExcludedRule;
  reason: string;
  source: { title: string; publisher: string; url: string };
  /** Further sources, shown after the first as "Also: <title>". */
  more_sources?: { title: string; publisher: string; url: string }[];
  trackers: string[];
}

export function getExcluded(): Excluded[] {
  const items = data as Excluded[];
  items.forEach((e, n) => {
    const where = `src/data/excluded.json entry ${n + 1} (${e.title ?? 'no title'})`;
    if (!e.title || !e.reason || !e.company) throw new Error(`${where}: title, company and reason are required.`);
    if (!isValidPartialDate(e.date)) throw new Error(`${where}: date must be "YYYY-MM-DD", "YYYY-MM" or "YYYY".`);
    if (e.date_label !== undefined && !/\b\d{4}$/.test(e.date_label)) throw new Error(`${where}: date_label must end with a year.`);
    if (!(EXCLUDED_RULES as readonly string[]).includes(e.rule)) throw new Error(`${where}: unknown rule "${e.rule}".`);
    if (!e.source?.url || !/^https:\/\//.test(e.source.url) || !e.source.title || !e.source.publisher) throw new Error(`${where}: the source needs a title, a publisher and an https URL.`);
    if (e.more_sources !== undefined && (!Array.isArray(e.more_sources) || e.more_sources.some((s) => !s?.url || !/^https:\/\//.test(s.url) || !s.title || !s.publisher))) throw new Error(`${where}: each of more_sources needs a title, a publisher and an https URL.`);
    if (e.former_id !== undefined && !/^AET-\d{3,}$/.test(e.former_id)) throw new Error(`${where}: former_id must be an incident ID such as "AET-028".`);
    if (!Array.isArray(e.trackers)) throw new Error(`${where}: trackers must be a list.`);
  });
  const formerIds = items.flatMap((e) => (e.former_id ? [e.former_id] : []));
  const twice = formerIds.find((id, n) => formerIds.indexOf(id) !== n);
  if (twice) throw new Error(`src/data/excluded.json: two entries give former_id ${twice}.`);
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
