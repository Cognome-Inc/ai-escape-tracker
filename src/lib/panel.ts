// The incident panel beside the chart. One function builds its HTML, so the
// build (for the shareable /chart/<id>/ pages) and the browser render the same thing.

import { companyColor } from './companies';
import { METHODS } from './methods';
import { esc, REACH_LABELS, STATUS_LABELS, type Point } from './chart';

export interface PanelLinks {
  /** Public URL of this selection, used for sharing. */
  shareUrl: string;
  /** The incident's own page. */
  pageUrl: string;
  /** Where "Play the story" goes without JavaScript. */
  playUrl: string;
}

export function linkedInShare(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

export function renderPanel(p: Point, links: PanelLinks): string {
  const env = p.environment === 'testing' ? 'Testing' : 'Real world';
  return `
  <div class="panel-head">
    <p class="panel-kicker"><span class="cdot" style="background:${companyColor(p.company)}"></span>${esc(p.company)} · ${esc(p.dateLabel)}</p>
    <button type="button" class="panel-close" aria-label="Close panel">×</button>
  </div>
  <h2 class="panel-title" id="panel-title">${esc(p.title)}</h2>
  <p class="panel-summary">${esc(p.summary)}</p>
  ${p.hasStory ? `<a class="btn-primary panel-play" href="${esc(links.playUrl)}" data-play="${esc(p.id)}">Play the story</a>` : ''}
  <dl class="panel-facts">
    <dt>How far it got</dt><dd>${p.reach} of 5. ${esc(REACH_LABELS[p.reach])}</dd>
    <dt>Escape method</dt><dd>${esc(METHODS[p.method].label)}</dd>
    <dt>Status</dt><dd>${esc(STATUS_LABELS[p.status])}</dd>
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
        <a class="share-li" href="${esc(linkedInShare(links.shareUrl))}" target="_blank" rel="noopener">Share on LinkedIn</a>
      </div>
    </details>
    <a class="panel-page" href="${esc(links.pageUrl)}">Incident page</a>
  </div>`;
}
