// Checks the built site.
// 1. Scripts load only from the site itself. No inline scripts run. No outside hosts.
// 2. Without JavaScript, the home page still has every incident: one dot per
//    incident in the static timeline and one row per incident in the table.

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

for (const file of files) {
  const rel = path.relative(dist, file);
  if (/\.m?js$/.test(file) && !rel.startsWith(path.join('ai-escape-tracker', '_astro') + path.sep)) {
    problems.push(`${rel}: JavaScript file outside ai-escape-tracker/_astro/`);
  }
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    const body = m[2].trim();
    const src = /\bsrc\s*=\s*"([^"]*)"/i.exec(attrs)?.[1];
    const type = /\btype\s*=\s*"([^"]*)"/i.exec(attrs)?.[1]?.toLowerCase();
    if (type === 'application/json') continue;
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
const dots = (index.match(/<a class="dot"/g) || []).length;
const tbody = /<tbody>([\s\S]*?)<\/tbody>/.exec(index)?.[1] ?? '';
const rows = (tbody.match(/<tr\b/g) || []).length;
if (dots !== incidents.length) problems.push(`index.html: static timeline has ${dots} dots for ${incidents.length} incidents.`);
if (rows !== incidents.length) problems.push(`index.html: table has ${rows} rows for ${incidents.length} incidents.`);
if (/id="chart-scroll"[^>]*\bhidden\b/.test(index)) problems.push('index.html: the static timeline is hidden.');

const pages = files.filter((f) => f.endsWith('.html')).length;
if (problems.length > 0) {
  console.error('FAIL: the built site breaks the script or no-JavaScript rules.');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`PASS: ${pages} HTML pages. Scripts load only from the site. The home page shows all ${incidents.length} incidents without JavaScript.`);
