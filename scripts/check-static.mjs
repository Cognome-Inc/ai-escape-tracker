// Checks the built site.
// 1. Scripts load only from the site itself. No inline scripts run. No outside hosts.
// 2. Without JavaScript, the home page still has every incident: one dot per
//    incident in the static chart, one row per incident in
//    the list page's table, and the safety sign shows the real number of days.
//    The list and the JSON feed run newest first, in the chart's order.
// 3. The embed page (embed/) has every incident, opens incident pages in a new
//    tab, carries noindex and a canonical link, and only it may be framed.
// 4. No other page in dist/ai-escape-tracker/ carries a noindex tag, except the
//    redirect pages at old addresses (src/data/redirects.json). Search engines
//    index the site on www.cognome.com.
// 5. Each redirect page sends visitors to its new address with a meta refresh,
//    a canonical link and a plain link, and the sitemap leaves it out.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const site = path.join(dist, 'ai-escape-tracker');
const BASE = '/ai-escape-tracker/';

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

if (!existsSync(site)) {
  console.error('FAIL: dist/ai-escape-tracker/ does not exist. Run `npm run build` first.');
  process.exit(1);
}

const problems = [];
const files = walk(dist);
const redirects = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'redirects.json'), 'utf8'));
const redirectFiles = redirects.map((r) => path.join('ai-escape-tracker', ...r.from.split('/').filter(Boolean), 'index.html'));

for (const file of files) {
  const rel = path.relative(dist, file);
  if (/\.m?js$/.test(file) && !rel.startsWith(path.join('ai-escape-tracker', '_astro') + path.sep)) {
    problems.push(`${rel}: JavaScript file outside ai-escape-tracker/_astro/`);
  }
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(file, 'utf8');
  // The site folder only. azure/index.html (the Azure fallback at the top of dist/) keeps its noindex.
  const inSite = rel.startsWith(path.join('ai-escape-tracker') + path.sep);
  const mayNoindex = rel === path.join('ai-escape-tracker', 'embed', 'index.html') || redirectFiles.includes(rel);
  if (inSite && !mayNoindex && /<meta name="robots"[^>]*noindex/i.test(html)) {
    problems.push(`${rel}: noindex tag. Only the embed page and the redirect pages may keep search engines out.`);
  }
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    const body = m[2].trim();
    const src = /\bsrc\s*=\s*"([^"]*)"/i.exec(attrs)?.[1];
    const type = /\btype\s*=\s*"([^"]*)"/i.exec(attrs)?.[1]?.toLowerCase();
    if (type === 'application/json' || type === 'application/ld+json') continue;
    if (!src) {
      if (body) problems.push(`${rel}: inline script. The security policy blocks it. Load it from a file.`);
      continue;
    }
    if (/^(https?:)?\/\//i.test(src) || !src.startsWith(BASE)) {
      problems.push(`${rel}: script from outside the site: ${src}`);
    }
  }
}

// The home page must work without JavaScript.
const index = readFileSync(path.join(site, 'index.html'), 'utf8');
const { incidents } = JSON.parse(readFileSync(path.join(site, 'incidents.json'), 'utf8'));
const dots = (index.match(/<a class="dot[" ]/g) || []).length;
if (dots !== incidents.length) problems.push(`index.html: static chart has ${dots} dots for ${incidents.length} incidents.`);
// The full table lives on the list page.
const listHtml = readFileSync(path.join(site, 'list', 'index.html'), 'utf8');
const tbody = /<tbody>([\s\S]*?)<\/tbody>/.exec(listHtml)?.[1] ?? '';
const rows = (tbody.match(/<tr\b/g) || []).length;
if (rows !== incidents.length) problems.push(`list/index.html: table has ${rows} rows for ${incidents.length} incidents.`);
// The list and the JSON feed run newest first, in the chart's order (chartDate in src/lib/dates.ts).
const chartDate = (i) => {
  const parts = i.date_occurred.split('-').length;
  return parts === 3 ? i.date_occurred : parts === 2 ? `${i.date_occurred}-15` : i.date_reported;
};
for (let n = 1; n < incidents.length; n++) {
  const [a, b] = [incidents[n - 1], incidents[n]];
  if (chartDate(a) < chartDate(b)) problems.push(`incidents.json: ${b.id} (${chartDate(b)}) comes after the older ${a.id} (${chartDate(a)}).`);
}
// Stable IDs (AET-001 upward): present, well formed and unique. Shown on the list, the incident pages and the panels.
const ids = incidents.map((i) => i.incident_id);
ids.forEach((id, n) => {
  if (!/^AET-\d{3,}$/.test(id ?? '')) problems.push(`incidents.json: ${incidents[n].id} has no valid incident_id.`);
});
if (new Set(ids).size !== ids.length) problems.push('incidents.json: two incidents share an incident_id.');
for (const i of incidents) {
  if (!['Primary', 'Corroborated', 'Single report'].includes(i.source_strength)) problems.push(`incidents.json: ${i.id} has no source_strength.`);
  if (!tbody.includes(`>${i.incident_id}<`)) problems.push(`list/index.html: the row for ${i.id} does not show ${i.incident_id}.`);
  for (const page of [['incidents', i.id, 'index.html'], ['chart', i.id, 'index.html']]) {
    const file = path.join(site, ...page);
    if (!existsSync(file)) problems.push(`${page.join('/')}: missing.`);
    else if (!readFileSync(file, 'utf8').includes(i.incident_id)) problems.push(`${page.join('/')}: does not show ${i.incident_id}.`);
  }
}
// Reuse and citation: the CSV, the RSS feed, the sitemap and llms.txt cover every incident.
const csvFile = path.join(site, 'incidents.csv');
if (!existsSync(csvFile)) problems.push('incidents.csv: missing.');
else {
  const csv = readFileSync(csvFile, 'utf8');
  const csvIds = [...csv.matchAll(/^\uFEFF?(AET-\d{3,}),/gm)].map((m) => m[1]);
  if (csvIds.join() !== ids.join()) problems.push('incidents.csv: the rows do not match incidents.json (one row per incident, the same order).');
}
const feedFile = path.join(site, 'feed.xml');
if (!existsSync(feedFile)) problems.push('feed.xml: missing.');
else {
  const feed = readFileSync(feedFile, 'utf8');
  for (const id of ids) if (!feed.includes(`<guid isPermaLink="false">${id}-added-`)) problems.push(`feed.xml: no "added" item for ${id}.`);
}
const sitemapFile = path.join(site, 'sitemap.xml');
if (!existsSync(sitemapFile)) problems.push('sitemap.xml: missing.');
else {
  const sitemap = readFileSync(sitemapFile, 'utf8');
  for (const i of incidents) if (!sitemap.includes(`/incidents/${i.id}/</loc>`)) problems.push(`sitemap.xml: ${i.id} is missing.`);
  if (sitemap.includes('/embed/')) problems.push('sitemap.xml: lists the embed page, which carries noindex.');
  for (const r of redirects) if (sitemap.includes(`/${r.from}</loc>`)) problems.push(`sitemap.xml: lists the redirect page ${r.from}, which carries noindex.`);
}
// Redirect pages: each old address sends visitors to its new page.
const escapeAttr = (s) => s.replace(/&/g, '&amp;');
redirects.forEach((r, n) => {
  const file = path.join(dist, redirectFiles[n]);
  if (!existsSync(file)) { problems.push(`${r.from}: the redirect page is missing.`); return; }
  const html = readFileSync(file, 'utf8');
  const target = `${BASE}${r.to}`;
  const [page, hash] = r.to.split('#');
  if (!html.includes(`<meta http-equiv="refresh" content="0; url=${escapeAttr(target)}"`)) problems.push(`${r.from}: no meta refresh to ${target}.`);
  if (!/<meta name="robots" content="noindex"/.test(html)) problems.push(`${r.from}: noindex is missing.`);
  if (!new RegExp(`<link rel="canonical" href="https?://[^"]*${BASE}${page}"`).test(html)) problems.push(`${r.from}: the canonical link does not point at ${BASE}${page}.`);
  if (!html.includes(`<a href="${escapeAttr(target)}"`)) problems.push(`${r.from}: no plain link to ${target}.`);
  const targetFile = path.join(site, ...page.split('/').filter(Boolean), 'index.html');
  if (!existsSync(targetFile)) problems.push(`${r.from}: the target page ${page} is missing.`);
  else if (hash && !readFileSync(targetFile, 'utf8').includes(`id="${hash}"`)) problems.push(`${r.from}: ${page} has no #${hash}.`);
});
if (!existsSync(path.join(site, 'llms.txt'))) problems.push('llms.txt: missing.');
// Methodology and "What we excluded": the pages exist, cover the statuses and the
// reach scale, and are linked from About, the footer and the line under the chart.
const methodFile = path.join(site, 'methodology', 'index.html');
if (!existsSync(methodFile)) problems.push('methodology/index.html: missing.');
else {
  const page = readFileSync(methodFile, 'utf8');
  for (const id of ['7-reach', '8-statuses']) if (!page.includes(`id="${id}"`)) problems.push(`methodology/index.html: no section #${id}.`);
  for (const s of ['Escaped', 'Reported', 'Disputed', 'Borderline']) if (!page.includes(`>${s}<`)) problems.push(`methodology/index.html: the status ${s} is missing.`);
  // Section 4 has one bullet per excluded-page heading, each with its own anchor, in the same order.
  if (!page.includes('id="what-a-boundary-is"')) problems.push('methodology/index.html: no "What a boundary is" section.');
  const rules = [...readFileSync(path.join(root, 'src', 'lib', 'excluded.ts'), 'utf8').matchAll(/^  '([^']+)',$/gm)].map((m) => m[1]);
  const anchor = (r) => 'rule-' + r.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const at = rules.map((r) => page.indexOf(`id="${anchor(r)}"`));
  rules.forEach((r, n) => { if (at[n] < 0) problems.push(`methodology/index.html: no bullet with id="${anchor(r)}" for "${r}".`); });
  if (at.every((x) => x >= 0) && at.some((x, n) => n && x < at[n - 1])) problems.push('methodology/index.html: the section 4 bullets are not in the order of the excluded page headings.');
  const ex = path.join(site, 'excluded', 'index.html');
  if (existsSync(ex)) {
    const exPage = readFileSync(ex, 'utf8');
    for (const r of rules) if (exPage.includes(`<h2 id="${anchor(r).slice(5)}"`) && !exPage.includes(`methodology/#${anchor(r)}"`)) problems.push(`excluded/index.html: the "${r}" heading does not link to its own bullet.`);
  }
}
if (!/class="size-key-link" href="[^"]*\/methodology\/#7-reach"/.test(index)) problems.push('index.html: the dot-size key does not link to the reach scale.');
const aboutPage = readFileSync(path.join(site, 'about', 'index.html'), 'utf8');
if (!aboutPage.includes(`href="${BASE}methodology/"`)) problems.push('about/index.html: no link to the Methodology page.');
for (const [name, html] of [['index.html', index], ['about/index.html', aboutPage]]) {
  const footer = /<footer[\s\S]*?<\/footer>/.exec(html)?.[0] ?? '';
  if (!footer.includes(`href="${BASE}methodology/"`)) problems.push(`${name}: the footer does not link to the Methodology page.`);
  if (!footer.includes(`href="${BASE}excluded/"`)) problems.push(`${name}: the footer does not link to What we excluded.`);
}
// The email signup line: a plain link in a new tab on the tracker, and never on the embed.
const signup = '<a href="https://share.hsforms.com/1jFKQ6xrEQPGPZQlKZCU_pgnidof" target="_blank" rel="noopener">Notify me →</a>';
if (!index.includes(signup)) problems.push('index.html: the email signup link is missing or does not open in a new tab.');
if (readFileSync(path.join(site, 'embed', 'index.html'), 'utf8').includes('hsforms')) problems.push('embed/index.html: shows the email signup link. It belongs on the tracker only.');
if (!/<a class="list-link" id="excluded-link" href="[^"]*\/excluded\/">What we excluded<\/a>/.test(index)) problems.push('index.html: the line under the chart does not link to What we excluded.');
if (!aboutPage.includes(`href="${BASE}excluded/"`)) problems.push('about/index.html: no link to What we excluded.');
const excluded = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'excluded.json'), 'utf8'));
const ncFile = path.join(site, 'excluded', 'index.html');
if (!existsSync(ncFile)) problems.push('excluded/index.html: missing.');
else {
  const page = readFileSync(ncFile, 'utf8');
  const shown = (page.match(/data-excluded/g) || []).length;
  if (shown !== excluded.length) problems.push(`excluded/index.html: shows ${shown} events, not the ${excluded.length} in excluded.json.`);
  if (!page.includes(`We discovered these ${excluded.length} events`)) problems.push('excluded/index.html: the intro does not give the number of events.');
}
// Stats: the total is right, each breakdown adds up to it, and every number opens its incidents.
// What a page shows or reads aloud: no script data, no data-* attributes, no ?company= links.
const shownText = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/ data-[a-z-]+="[^"]*"/g, '').replace(/company=Company[^"&]*/g, '');
const statsFile = path.join(site, 'stats', 'index.html');
if (!existsSync(statsFile)) problems.push('stats/index.html: missing.');
else {
  const page = readFileSync(statsFile, 'utf8');
  const tile = /data-stat="total" data-value="(\d+)"/.exec(page);
  if (!tile || Number(tile[1]) !== incidents.length) problems.push(`stats/index.html: the total is not ${incidents.length}.`);
  for (const group of ['by-company', 'by-method', 'by-reach']) {
    const sum = [...page.matchAll(new RegExp(`data-stat="${group}:[^"]+" data-value="(\\d+)"`, 'g'))].reduce((n, m) => n + Number(m[1]), 0);
    if (sum !== incidents.length) problems.push(`stats/index.html: ${group} adds up to ${sum}, not ${incidents.length}.`);
  }
  for (const m of page.matchAll(/<details class="stat-row" data-stat="([^"]+)" data-value="(\d+)">([\s\S]*?)<\/details>/g)) {
    const links = (m[3].match(/href="[^"]*\/incidents\/[^"]+\/"/g) || []).length;
    if (links !== Number(m[2])) problems.push(`stats/index.html: ${m[1]} says ${m[2]} but links ${links} incidents.`);
  }
  const med = /data-stat="median-days" data-value="([^"]*)"/.exec(page);
  if (med && med[1] && !/^\d+$/.test(med[1])) problems.push(`stats/index.html: the median (${med[1]}) must be a whole number of days.`);
  if (shownText(page).includes('Company not named')) problems.push('stats/index.html: shows "Company not named"; the site shows "Not named".');
}
// Status filters: the tracker, the embed and the list offer all four statuses, named as on About.
const STATUS_NAMES = ['Escaped', 'Reported', 'Disputed', 'Borderline'];
const embedHtml = existsSync(path.join(site, 'embed', 'index.html')) ? readFileSync(path.join(site, 'embed', 'index.html'), 'utf8') : '';
for (const [name, html, id] of [['index.html', index, 'f-status'], ['embed/index.html', embedHtml, 'e-status'], ['list/index.html', listHtml, 'l-status']]) {
  const select = new RegExp(`<select id="${id}"[\\s\\S]*?</select>`).exec(html)?.[0] ?? '';
  for (const s of STATUS_NAMES) if (!select.includes(`<option value="${s}">${s}</option>`)) problems.push(`${name}: the status filter has no "${s}" option.`);
}
// The company dropdown, on the tracker and the embed: every company with its count, most
// escapes first, "Not named" last; the counts add up. Both have the clickable color key.
// The site shows "Not named", never the data value "Company not named".
for (const [name, html, keyId] of [['index.html', index, 'chart-key'], ['embed/index.html', embedHtml, 'em-key']]) {
  const opts = [...html.matchAll(/<li class="cpick-opt"[^>]*data-company="([^"]+)"[^>]*>[\s\S]*?\((\d+)\)<\/li>/g)].map((m) => ({ company: m[1], n: Number(m[2]) }));
  const total = opts.reduce((s, o) => s + o.n, 0);
  if (total !== incidents.length) problems.push(`${name}: the company dropdown counts add up to ${total}, not ${incidents.length}.`);
  const named = opts.filter((o) => o.company !== 'Company not named');
  if (named.some((o, i) => i > 0 && o.n > named[i - 1].n)) problems.push(`${name}: the company dropdown is not sorted by escape count.`);
  const nn = opts.findIndex((o) => o.company === 'Company not named');
  if (nn >= 0 && nn !== opts.length - 1) problems.push(`${name}: "Not named" is not last in the company dropdown.`);
  if (!new RegExp(`<ul class="chart-key" id="${keyId}"`).test(html)) problems.push(`${name}: the color key is missing.`);
  if (shownText(html).includes('Company not named')) problems.push(`${name}: shows "Company not named"; the site shows "Not named".`);
  if (/Not yet confirmed|\. Confirmed[." ·]/.test(html)) problems.push(`${name}: a dot label uses "Confirmed" or "Not yet confirmed"; use the status names.`);
}
if (shownText(listHtml).includes('Company not named')) problems.push('list/index.html: shows "Company not named"; the site shows "Not named".');
// List page controls need JavaScript, so they start hidden. Every row carries its search text.
if (!/<form class="list-controls" id="list-controls"[^>]*\bhidden\b/.test(listHtml)) problems.push('list/index.html: the search and sort controls must start hidden.');
if ((tbody.match(/<tr data-search="/g) || []).length !== incidents.length) problems.push('list/index.html: a row has no search text.');
// Freshness: the changelog page lists every entry, and every page's "Updated" line
// shows the newest changelog date and the real number of incidents.
const changelog = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'changelog.json'), 'utf8'));
const newest = changelog.map((c) => c.date).sort().at(-1);
const changelogFile = path.join(site, 'changelog', 'index.html');
if (!existsSync(changelogFile)) problems.push('changelog/index.html: missing.');
else {
  const page = readFileSync(changelogFile, 'utf8');
  const shown = (page.match(/<li data-change(?:-id="[^"]+")?(?: data-change)?="/g) || []).length;
  if (shown !== changelog.length) problems.push(`changelog/index.html: shows ${shown} changes, not the ${changelog.length} in changelog.json.`);
  for (const c of changelog) {
    if (c.change === 'launched') {
      if (!page.includes(`data-change="launched" data-launch-count="${c.ids.length}"`)) problems.push(`changelog/index.html: no launch line with ${c.ids.length} incidents.`);
    } else if (c.change === 'methodology') {
      if (!page.includes('data-change="methodology"')) problems.push('changelog/index.html: no methodology line.');
    } else if (!page.includes(`data-change-id="${c.id}" data-change="${c.change}"`)) problems.push(`changelog/index.html: no ${c.change} line for ${c.id}.`);
  }
  // A removed ID is retired for good.
  for (const c of changelog.filter((x) => x.change === 'removed')) {
    if (incidents.some((i) => i.incident_id === c.id)) problems.push(`${c.id} was removed, but a published incident uses it again. Never reuse a removed ID.`);
  }
}
for (const page of [['index.html'], ['list', 'index.html'], ['about', 'index.html'], ['changelog', 'index.html']]) {
  const file = path.join(site, ...page);
  if (!existsSync(file)) continue;
  const m = /id="updated-line" data-updated="([^"]+)" data-count="(\d+)"/.exec(readFileSync(file, 'utf8'));
  if (!m) problems.push(`${page.join('/')}: the "Updated" line is missing.`);
  else if (m[1] !== newest || Number(m[2]) !== incidents.length) problems.push(`${page.join('/')}: the "Updated" line says ${m[1]} and ${m[2]} incidents, not ${newest} and ${incidents.length}.`);
}
for (const i of incidents) {
  for (const page of [['incidents', i.id, 'index.html'], ['chart', i.id, 'index.html']]) {
    const file = path.join(site, ...page);
    if (existsSync(file) && !readFileSync(file, 'utf8').includes(`data-cite-id="${i.incident_id}"`)) problems.push(`${page.join('/')}: no "Cite this" box.`);
  }
}
const rowIds = [...tbody.matchAll(/<tr\b[\s\S]*?href="[^"]*\/incidents\/([^/"]+)\/"/g)].map((m) => m[1]);
if (rowIds.join() !== incidents.map((i) => i.id).join()) problems.push('list/index.html: the rows are not in the chart order of incidents.json.');
if (/id="chart-area"[^>]*\bhidden\b/.test(index)) problems.push('index.html: the static chart is hidden.');
// The safety sign must hold the real number in plain HTML.
const flip = /<p class="flip" id="flip" data-days(?:="(\d*)")?[^>]*>([\s\S]*?)<\/p>/.exec(index);
if (!flip) problems.push('index.html: the safety sign is missing.');
// Every incident has a counting date (src/lib/dates.ts), so the sign always shows a number.
else if (incidents.length > 0) {
  const shown = flip[2].replace(/<[^>]+>/g, '').replace(/\s/g, '');
  if (!flip[1] || Number(shown) !== Number(flip[1])) problems.push(`index.html: the sign shows "${shown}", not the number of days (${flip[1]}).`);
  // The browser counts on from this date, so the number stays current between builds.
  if (!/data-from="\d{4}-\d{2}-\d{2}"/.test(flip[0])) problems.push('index.html: the sign has no data-from date, so the counter cannot stay current.');
}

// The embed page: one dot per incident, each opening in a new tab; noindex; canonical to the tracker.
const embedFile = path.join(site, 'embed', 'index.html');
if (!existsSync(embedFile)) problems.push('embed/index.html: missing.');
else {
  const embed = readFileSync(embedFile, 'utf8');
  const embedDots = embed.match(/<a [^>]*class="dot[" ][^>]*>/g) || [];
  if (embedDots.length !== incidents.length) problems.push(`embed/index.html: static chart has ${embedDots.length} dots for ${incidents.length} incidents.`);
  if (embedDots.some((a) => !/target="_blank"/.test(a))) problems.push('embed/index.html: a dot does not open in a new tab.');
  if (!/<meta name="robots" content="noindex"/.test(embed)) problems.push('embed/index.html: noindex is missing.');
  if (!/<link rel="canonical" href="https?:\/\/[^"]*\/ai-escape-tracker\/"/.test(embed)) problems.push('embed/index.html: the canonical link must point at the main tracker.');
  if (!/class="em-credit"[^>]*target="_blank"[^>]*>AI Escape Tracker by Cognome</.test(embed)) problems.push('embed/index.html: the credit line is missing.');
}
// Framing: every page sends frame-ancestors 'none', except embed/.
const swa = JSON.parse(readFileSync(path.join(dist, 'staticwebapp.config.json'), 'utf8'));
if (!/frame-ancestors 'none'/.test(swa.globalHeaders?.['Content-Security-Policy'] ?? '')) problems.push("staticwebapp.config.json: the global policy must keep frame-ancestors 'none'.");
for (const r of swa.routes ?? []) {
  const csp = r.headers?.['Content-Security-Policy'];
  if (!csp) continue;
  const embedRoute = r.route === `${BASE}embed/` || r.route === `${BASE}embed/*`;
  if (!embedRoute && !/frame-ancestors 'none'/.test(csp)) problems.push(`staticwebapp.config.json: route ${r.route} allows framing. Only ${BASE}embed/ may.`);
}
const embedRoutes = (swa.routes ?? []).filter((r) => r.route?.startsWith(`${BASE}embed/`));
if (embedRoutes.length === 0 || embedRoutes.some((r) => !/frame-ancestors \*/.test(r.headers?.['Content-Security-Policy'] ?? ''))) {
  problems.push(`staticwebapp.config.json: ${BASE}embed/ must allow framing (frame-ancestors *).`);
}

const pages = files.filter((f) => f.endsWith('.html')).length;
if (problems.length > 0) {
  console.error('FAIL: the built site breaks the script or no-JavaScript rules.');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`PASS: ${pages} HTML pages. Scripts load only from the site. The home page and the embed show all ${incidents.length} incidents without JavaScript. Only embed/ may be framed. Only embed/ and the redirect pages (${redirects.length}) carry noindex.`);
