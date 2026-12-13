// RSS 2.0 feed of new, updated and removed incidents and rule changes, newest first, from src/data/changelog.json.
import type { APIRoute } from 'astro';
import { getIncidents, SITE_URL } from '../lib/incidents';
import { getChanges, removedTitle } from '../lib/changelog';
import { escapeDateText } from '../lib/dates';

const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** RFC 822 date at noon UTC, as RSS requires. */
const rfc822 = (date: string) => new Date(`${date}T12:00:00Z`).toUTCString();

export const GET: APIRoute = async () => {
  const changes = getChanges(await getIncidents());
  // The launch entry becomes one "New" item per incident the site launched with.
  const flat = changes.flatMap((c) => c.change === 'launched'
    ? c.incidents!.map((incident) => ({ ...c, change: 'added' as const, id: incident.data.incident_id, ids: undefined, incident }))
    : [c]);
  const items = flat.map((c) => {
    let title: string, url: string, guid: string, description: string;
    if (c.change === 'methodology') {
      title = `Methodology: ${c.note}`;
      url = `${SITE_URL}methodology/`;
      guid = `methodology-${c.date}-${c.note}`;
      description = c.note!;
    } else if (c.change === 'removed') {
      title = `Removed: ${c.id}. ${c.title}`;
      url = `${SITE_URL}changelog/`;
      guid = `${c.id}-removed-${c.date}`;
      description = c.note!;
    } else if (!c.incident) {
      title = `${c.change === 'added' ? 'New' : 'Updated'}: ${c.id}. ${removedTitle(c.id!)}`;
      url = `${SITE_URL}changelog/`;
      guid = `${c.id}-${c.change}-${c.date}`;
      description = `${c.note ? c.note + ' ' : ''}Removed later.`;
    } else {
      const d = c.incident!.data;
      title = `${c.change === 'added' ? 'New' : 'Updated'}: ${d.incident_id}. ${d.title}`;
      url = `${SITE_URL}incidents/${c.incident!.id}/`;
      guid = `${d.incident_id}-${c.change}-${c.date}`;
      const when = `Escape date: ${escapeDateText(d)}.`;
      description = c.change === 'updated' ? `${c.note} ${when} ${d.summary}` : `${when} ${d.summary}`;
    }
    return [
      '    <item>',
      `      <title>${xml(title)}</title>`,
      `      <link>${xml(url)}</link>`,
      `      <guid isPermaLink="false">${xml(guid)}</guid>`,
      `      <pubDate>${rfc822(c.date)}</pubDate>`,
      `      <description>${xml(description)}</description>`,
      '    </item>',
    ].join('\n');
  });
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>AI Escape Tracker: changes</title>',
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
