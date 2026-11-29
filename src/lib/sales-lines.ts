// The rotating Cognome message on the chart. The copy lives in
// src/data/sales-lines.json so it can be edited without touching code.
// Held messages never reach the page. Every link gets tracking parameters,
// so clicks can be counted per message.

import file from '../data/sales-lines.json';

export interface SalesLine {
  number: number;
  question: string;
  linkText: string;
  /** The link with utm_source and utm_content added. */
  href: string;
}

const UTM_SOURCE = 'ai-escape-tracker';

/** Every message that is not on hold, in number order. The build fails on a malformed entry. */
export function salesLines(): SalesLine[] {
  const seen = new Set<number>();
  const lines = file.messages.map((m, i) => {
    const where = `src/data/sales-lines.json, entry ${i + 1}`;
    if (!Number.isInteger(m.number) || m.number < 1) throw new Error(`${where}: number must be a whole number from 1 up.`);
    if (seen.has(m.number)) throw new Error(`${where}: number ${m.number} is used twice.`);
    seen.add(m.number);
    if (typeof m.question !== 'string' || !m.question.trim()) throw new Error(`${where}: question is missing.`);
    if (typeof m.linkText !== 'string' || !m.linkText.trim()) throw new Error(`${where}: linkText is missing.`);
    if (typeof m.hold !== 'boolean') throw new Error(`${where}: hold must be true or false.`);
    let url: URL;
    try { url = new URL(m.url); } catch { throw new Error(`${where}: url is not a valid address.`); }
    if (url.protocol !== 'https:') throw new Error(`${where}: url must start with https://.`);
    url.searchParams.set('utm_source', UTM_SOURCE);
    url.searchParams.set('utm_content', String(m.number));
    return { number: m.number, question: m.question, linkText: m.linkText, href: url.href, hold: m.hold };
  });
  return lines.filter((m) => !m.hold).sort((a, b) => a.number - b.number)
    .map(({ number, question, linkText, href }) => ({ number, question, linkText, href }));
}
