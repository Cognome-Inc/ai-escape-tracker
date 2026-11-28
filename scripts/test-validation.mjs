// Proves that incident validation works.
// 1. Copy the invalid test fixture into the incidents folder.
// 2. Run `astro sync`, which validates every incident file.
// 3. Expect a failure that names each broken field.
// 4. Delete the copy, even when the test fails.
// The fixture never reaches the published site.

import { copyFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixture = path.join(root, 'tests/fixtures/invalid-incident.md');
const target = path.join(root, 'src/content/incidents/zz-validation-test-fixture.md');
const astro = path.join(root, 'node_modules/.bin/astro');

const expected = [
  'data does not match collection schema',
  'date_occurred: Use a real date',
  'date_reported: Write the date in quotes',
  'environment',
  'status',
  'sources: List at least one source.',
  'escape_method',
  'reach must be 1 to 5.',
  'unknown_field',
];

if (existsSync(target)) {
  console.error(`Stop: ${path.relative(root, target)} already exists. Delete it and run the test again.`);
  process.exit(1);
}

let failed = false;
try {
  copyFileSync(fixture, target);
  const result = spawnSync(astro, ['sync'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
  });
  // CI runners force colored output. Remove ANSI codes before matching text.
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.replace(/\x1b\[[0-9;]*m/g, '');

  if (result.status === 0) {
    console.error('FAIL: astro sync accepted the invalid test fixture. The schema is not strict enough.');
    failed = true;
  } else {
    const missing = expected.filter((text) => !output.includes(text));
    if (missing.length > 0) {
      console.error('FAIL: astro sync failed, but these expected errors were missing:');
      for (const m of missing) console.error(`  - ${m}`);
      console.error('\nFull output:\n' + output);
      failed = true;
    } else {
      console.log('PASS: the invalid test fixture was rejected for every expected reason.');
    }
  }
} finally {
  rmSync(target, { force: true });
}

process.exit(failed ? 1 : 0);
