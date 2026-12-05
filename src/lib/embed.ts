// The embeddable chart at /embed/. Shared by the embed page, the
// "Embed this chart" box on the tracker and its script.

/**
 * Frame height in pixels. The embed fits with no scrolling at this height at
 * frame widths of 400, 600, 800 and 1000. Test all four before you change it.
 */
export const EMBED_HEIGHT = 520;

/** The code another site pastes to show the chart. `live` is LIVE_URL. */
export function embedCode(live: string, company = ''): string {
  const q = company ? `?company=${encodeURIComponent(company)}` : '';
  return (
    `<iframe src="${live}embed/${q}" title="AI Escape Tracker" width="100%" height="${EMBED_HEIGHT}" style="border:0" loading="lazy"></iframe>\n` +
    `<p><a href="${live}">AI Escape Tracker</a> by Cognome</p>`
  );
}
