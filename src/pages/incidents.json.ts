// Static JSON export of every published incident.
// Built at build time. No server code runs in production.
import type { APIRoute } from 'astro';
import { getIncidents, SITE_URL } from '../lib/incidents';

export const GET: APIRoute = async () => {
  const incidents = await getIncidents();
  const body = {
    name: 'AI Escape Tracker',
    publisher: 'Cognome, Inc.',
    url: SITE_URL,
    license: 'CC BY 4.0',
    license_url: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: `Cognome, Inc., AI Escape Tracker, ${SITE_URL}`,
    incidents: incidents.map((i) => ({
      id: i.id,
      url: `${SITE_URL}incidents/${i.id}/`,
      ...i.data,
    })),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
