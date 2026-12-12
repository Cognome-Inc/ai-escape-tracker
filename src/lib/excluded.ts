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

/** The section of METHODOLOGY.md each rule comes from, as an anchor on /methodology/. */
export const RULE_SECTION: Record<ExcludedRule, string> = {
  'Simulated environment': '4-what-does-not-count',
  'Attempt that did not get out': '4-what-does-not-count',
  'No boundary crossed': '3-what-counts',
  'Intended path': 'capture-the-flag-tasks',
  'Mistake inside its own access': '3-what-counts',
  'Prompt injection or people using AI': '4-what-does-not-count',
  'Stayed inside its own environment': '4-what-does-not-count',
  'Not enough evidence': '9-source-standards',
};

export interface Excluded {
  title: string;
  date: string;
  company: string;
  rule: ExcludedRule;
  reason: string;
  source: { title: string; publisher: string; url: string };
  trackers: string[];
}

export function getExcluded(): Excluded[] {
  const items = data as Excluded[];
  items.forEach((e, n) => {
    const where = `src/data/excluded.json entry ${n + 1} (${e.title ?? 'no title'})`;
    if (!e.title || !e.reason || !e.company) throw new Error(`${where}: title, company and reason are required.`);
    if (!isValidPartialDate(e.date)) throw new Error(`${where}: date must be "YYYY-MM-DD", "YYYY-MM" or "YYYY".`);
    if (!(EXCLUDED_RULES as readonly string[]).includes(e.rule)) throw new Error(`${where}: unknown rule "${e.rule}".`);
    if (!e.source?.url || !/^https:\/\//.test(e.source.url) || !e.source.title || !e.source.publisher) throw new Error(`${where}: the source needs a title, a publisher and an https URL.`);
    if (!Array.isArray(e.trackers)) throw new Error(`${where}: trackers must be a list.`);
  });
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
