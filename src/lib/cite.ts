// "Cite this": one citation format for the incident page and the chart panel.
// Cognome, Inc., AI Escape Tracker, AET-025, "Title", https://..., accessed December 12, 2026.

import { formatDate } from './dates';

/** Shown in place of the date until the browser fills in today's date. */
export const ACCESSED_PLACEHOLDER = '[date accessed]';

export function citation(incidentId: string, title: string, url: string, accessed?: string): string {
  const when = accessed ? formatDate(accessed) : ACCESSED_PLACEHOLDER;
  return `Cognome, Inc., AI Escape Tracker, ${incidentId}, "${title}", ${url}, accessed ${when}.`;
}

/** Today's date in the reader's own time zone, "YYYY-MM-DD". */
export function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

import { SITE_URL } from './site';

/** The incident page's permanent address, used in citations. */
export function citeUrl(id: string): string {
  return `${SITE_URL}incidents/${id}/`;
}

const escHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The "Cite this" box. A details element, so the citation shows without
 * JavaScript. The script (src/scripts/cite.ts) fills in today's date and shows
 * the Copy button, which starts hidden.
 */
export function citeBlock(incidentId: string, title: string, id: string): string {
  const url = citeUrl(id);
  return `<details class="cite" data-cite-id="${escHtml(incidentId)}" data-cite-title="${escHtml(title)}" data-cite-url="${escHtml(url)}">` +
    `<summary>Cite this</summary>` +
    `<div class="cite-box"><p class="cite-text">${escHtml(citation(incidentId, title, url))}</p>` +
    `<button type="button" class="cite-copy" hidden>Copy citation</button></div></details>`;
}
