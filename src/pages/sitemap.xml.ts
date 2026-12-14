// Sitemap of every indexable page. The embed page (noindex) and the /chart/<id>/
// views of the tracker are left out: each incident has its own page. The
// redirect pages at old addresses (src/data/redirects.json, noindex) are left
// out too: nothing here lists them.
import type { APIRoute } from 'astro';
import { getIncidents, SITE_URL } from '../lib/incidents';
import { changeIds, getChanges } from '../lib/changelog';

export const GET: APIRoute = async () => {
  const incidents = await getIncidents();
  const changes = getChanges(incidents);
  const latest = changes[0]?.date;
  // Changes run newest first, so the first match is the incident's latest change.
  const lastChange = (id: string) => changes.find((c) => changeIds(c).includes(id))?.date;
  const pages: { loc: string; lastmod?: string }[] = [
    { loc: SITE_URL, lastmod: latest },
    { loc: `${SITE_URL}list/`, lastmod: latest },
    { loc: `${SITE_URL}about/` },
    { loc: `${SITE_URL}changelog/`, lastmod: latest },
    { loc: `${SITE_URL}stats/`, lastmod: latest },
    { loc: `${SITE_URL}methodology/` },
    { loc: `${SITE_URL}excluded/` },
    ...incidents.map((i) => ({ loc: `${SITE_URL}incidents/${i.id}/`, lastmod: lastChange(i.data.incident_id) })),
  ];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((p) => `  <url><loc>${p.loc}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
