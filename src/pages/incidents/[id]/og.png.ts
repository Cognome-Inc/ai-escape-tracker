// Share image for each incident page, 1200 x 630, built at build time.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { formatDate } from '../../../lib/dates';
import { getIncidents, type Incident } from '../../../lib/incidents';
import { companyColor, companyName } from '../../../lib/companies';
import { companyLabel, REACH_LABELS } from '../../../lib/chart';

export async function getStaticPaths() {
  const incidents = await getIncidents();
  return incidents.map((incident) => ({ params: { id: incident.id }, props: { incident } }));
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Break text into lines of at most `max` characters. */
function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    if ((line + ' ' + w).trim().length > max) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

export const GET: APIRoute = async ({ props }) => {
  const d = (props as { incident: Incident }).incident.data;
  const company = companyName(companyLabel(d.ai_company));
  const lines = wrap(d.title, 34).slice(0, 4);
  const kicker = d.story || d.story_link ? 'THE STORY' : 'INCIDENT';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FFFFFF"/>
  <rect width="1200" height="12" fill="#320E3B"/>
  <text x="80" y="110" font-family="Inter, Helvetica, Arial, sans-serif" font-size="26" font-weight="600" letter-spacing="4" fill="#6C1F80">AI ESCAPE TRACKER · ${kicker}</text>
  ${lines.map((l, i) => `<text x="80" y="${200 + i * 70}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="58" font-weight="700" fill="#222222">${esc(l)}</text>`).join('')}
  <circle cx="92" cy="${230 + lines.length * 70}" r="12" fill="${companyColor(company)}"/>
  <text x="116" y="${240 + lines.length * 70}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="30" fill="#222222">${esc(company)} · ${esc(formatDate(d.date_occurred))} · ${esc(REACH_LABELS[d.reach])}</text>
  <text x="80" y="580" font-family="Inter, Helvetica, Arial, sans-serif" font-size="24" fill="#5F6F78">Published by Cognome · www.cognome.com/ai-escape-tracker</text>
</svg>`;
  const png = await sharp(new TextEncoder().encode(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
