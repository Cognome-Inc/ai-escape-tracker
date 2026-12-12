// RSS 2.0 feed of new and updated incidents, newest first, from src/data/changelog.json.
import type { APIRoute } from 'astro';
import { getIncidents, SITE_URL } from '../lib/incidents';
import { getChanges } from '../lib/changelog';

const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** RFC 822 date at noon UTC, as RSS requires. */
const rfc822 = (date: string) => new Date(`${date}T12:00:00Z`).toUTCString();

export const GET: APIRoute = async () => {
  const changes = getChanges(await getIncidents());
  const items = changes.map((c) => {
    const d = c.incident.data;
    const url = `${SITE_URL}incidents/${c.incident.id}/`;
    const verb = c.change === 'added' ? 'New' : 'Updated';
    const description = c.change === 'updated' ? `${c.note} ${d.summary}` : d.summary;
    return [
      '    <item>',
      `      <title>${xml(`${verb}: ${d.incident_id}. ${d.title}`)}</title>`,
      `      <link>${xml(url)}</link>`,
      `      <guid isPermaLink="false">${xml(`${d.incident_id}-${c.change}-${c.date}`)}</guid>`,
      `      <pubDate>${rfc822(c.date)}</pubDate>`,
      `      <description>${xml(description)}</description>`,
      '    </item>',
    ].join('\n');
  });
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>AI Escape Tracker: new and updated incidents</title>',
    `    <link>${SITE_URL}</link>`,
    `    <atom:link href="${SITE_URL}feed.xml" rel="self" type="application/rss+xml" />`,
    '    <description>Incidents where an AI escaped containment and acted outside it, as they are added to or changed on the AI Escape Tracker. Published by Cognome, Inc.</description>',
    '    <language>en</language>',
    '    <copyright>Incident data CC BY 4.0, Cognome, Inc.</copyright>',
    changes[0] ? `    <lastBuildDate>${rfc822(changes[0].date)}</lastBuildDate>` : '',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].filter(Boolean).join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
