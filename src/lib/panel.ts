// The incident panel beside the chart. One function builds its HTML, so the
// build (for the shareable /chart/<id>/ pages) and the browser render the same thing.

import { companyColor, companyName } from './companies';
import { METHODS } from './methods';
import { esc, REACH_LABELS, statusText, type Point } from './chart';
import { citeBlock } from './cite';

export interface PanelLinks {
  /** Public URL of this selection, used for sharing. */
  shareUrl: string;
  /** The incident's own page. */
  pageUrl: string;
  /** Where "Watch the story" goes without JavaScript. */
  playUrl: string;
}

/**
 * Opens LinkedIn's post box with the incident title and the link already in the
 * text. The older share-offsite address takes only a URL and leaves the post
 * text empty; it shows nothing at all when LinkedIn cannot read the page.
 */
export function linkedInShare(title: string, url: string): string {
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(`${title}\n\n${url}`)}`;
}

export function renderPanel(p: Point, links: PanelLinks): string {
  const env = p.environment === 'testing' ? 'Testing' : 'Real world';
  return `
  <div class="panel-head">
    <p class="panel-kicker"><span class="cdot" style="background:${companyColor(p.company)}"></span>${esc(companyName(p.company))} · ${esc(p.dateLabel)} · <span class="incident-id">${esc(p.incidentId)}</span></p>
    <button type="button" class="panel-close" aria-label="Close panel">×</button>
  </div>
  <h2 class="panel-title" id="panel-title">${esc(p.title)}</h2>
  <p class="panel-summary">${esc(p.summary)}</p>
  ${p.hasStory ? `<a class="btn-primary panel-play" href="${esc(links.playUrl)}" data-play="${esc(p.id)}">Watch the story</a>` : ''}
  <dl class="panel-facts">
    ${p.dateNote ? `<dt>Date</dt><dd>${esc(p.dateNote)}</dd>` : ''}
    <dt>How far it got</dt><dd>${p.reach} of 5. ${esc(REACH_LABELS[p.reach])}</dd>
    <dt>Escape method</dt><dd>${esc(METHODS[p.method].label)}</dd>
    <dt>Status</dt><dd>${esc(statusText(p.status))}</dd>
    <dt>Environment</dt><dd>${env}</dd>
    <dt>Model</dt><dd>${esc(p.model)}</dd>
  </dl>
  <h3 class="panel-h3">Sources</h3>
  <ol class="panel-sources">
    ${p.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.title)}</a> <span>${esc(s.publisher)}</span></li>`).join('')}
  </ol>
  <div class="panel-actions">
    <details class="share">
      <summary>Share</summary>
      <div class="share-menu">
        <button type="button" class="share-copy" data-url="${esc(links.shareUrl)}">Copy link</button>
        <a class="share-li" href="${esc(linkedInShare(p.title, links.shareUrl))}" target="_blank" rel="noopener">Share on LinkedIn</a>
      </div>
    </details>
    <a class="panel-page" href="${esc(links.pageUrl)}">Incident page</a>
  </div>
  ${citeBlock(p.incidentId, p.title, p.id)}`;
}
