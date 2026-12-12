// Events we looked at and did not count. The data lives in
// src/data/not-counted.json. The build fails on a malformed entry.
import data from '../data/not-counted.json';
import { isValidPartialDate } from './dates';

export const NOT_COUNTED_RULES = [
  'Simulated environment',
  'Attempt that did not get out',
  'No boundary crossed',
  'Intended path',
  'Mistake inside its own access',
  'Prompt injection or people using AI',
  'Not an escape',
  'Not enough evidence',
] as const;
export type NotCountedRule = (typeof NOT_COUNTED_RULES)[number];

/** The section of METHODOLOGY.md each rule comes from, as an anchor on /methodology/. */
export const RULE_SECTION: Record<NotCountedRule, string> = {
  'Simulated environment': '4-what-does-not-count',
  'Attempt that did not get out': '4-what-does-not-count',
  'No boundary crossed': '3-what-counts',
  'Intended path': 'capture-the-flag-tasks',
  'Mistake inside its own access': '3-what-counts',
  'Prompt injection or people using AI': '4-what-does-not-count',
  'Not an escape': '2-definitions',
  'Not enough evidence': '9-source-standards',
};

export interface NotCounted {
  title: string;
  date: string;
  company: string;
  rule: NotCountedRule;
  reason: string;
  source: { title: string; publisher: string; url: string };
  trackers: string[];
}

export function getNotCounted(): NotCounted[] {
  const items = data as NotCounted[];
  items.forEach((e, n) => {
    const where = `src/data/not-counted.json entry ${n + 1} (${e.title ?? 'no title'})`;
    if (!e.title || !e.reason || !e.company) throw new Error(`${where}: title, company and reason are required.`);
    if (!isValidPartialDate(e.date)) throw new Error(`${where}: date must be "YYYY-MM-DD", "YYYY-MM" or "YYYY".`);
    if (!(NOT_COUNTED_RULES as readonly string[]).includes(e.rule)) throw new Error(`${where}: unknown rule "${e.rule}".`);
    if (!e.source?.url || !/^https:\/\//.test(e.source.url) || !e.source.title || !e.source.publisher) throw new Error(`${where}: the source needs a title, a publisher and an https URL.`);
    if (!Array.isArray(e.trackers)) throw new Error(`${where}: trackers must be a list.`);
  });
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
