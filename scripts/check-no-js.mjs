// Fails when the built site contains JavaScript.
// Every page must be readable as plain HTML without JavaScript.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

let files;
try {
  files = walk(dist);
} catch {
  console.error('FAIL: dist/ does not exist. Run `npm run build` first.');
  process.exit(1);
}

const problems = [];
for (const file of files) {
  const rel = path.relative(dist, file);
  if (/\.(m?js)$/.test(file)) problems.push(`${rel}: JavaScript file`);
  if (file.endsWith('.html') && /<script\b/i.test(readFileSync(file, 'utf8'))) {
    problems.push(`${rel}: contains a <script> tag`);
  }
}

const pages = files.filter((f) => f.endsWith('.html')).length;
if (problems.length > 0) {
  console.error('FAIL: the built site must not contain JavaScript.');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`PASS: ${pages} HTML pages and no JavaScript.`);
