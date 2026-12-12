// Proves that incident validation works.
// Runs once per invalid test fixture:
// 1. Copy the fixture into the incidents folder.
// 2. Run `astro sync`, which validates every incident file.
// 3. Expect a failure that names each broken field.
// 4. Delete the copy, even when the test fails.
// The fixture never reaches the published site.

import { copyFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const astro = path.join(root, 'node_modules/.bin/astro');

// Each fixture, with the errors its rejection must name.
// invalid-incident.md breaks the basic field rules. Its errors stop zod
// before the cross-field rules run, so invalid-status.md is valid except for
// its statuses and tests those rules.
const cases = [
  {
    fixture: 'tests/fixtures/invalid-incident.md',
    expected: [
      'data does not match collection schema',
      'date_occurred: Use a real date',
      'date_reported: Write the date in quotes',
      'environment',
      'status',
      'sources: List at least one source.',
      'escape_method',
      'reach must be 1 to 5.',
      'unknown_field',
      'incident_id',
      'source_strength',
    ],
  },
  {
    fixture: 'tests/fixtures/invalid-status.md',
    expected: [
      'data does not match collection schema',
      'status needs exactly one of Escaped or Reported.',
      'Borderline needs borderline_reason',
    ],
  },
  {
    // Valid except date_occurred_label, which gives no counting date.
    fixture: 'tests/fixtures/invalid-date-label.md',
    expected: ['data does not match collection schema', 'date_occurred_label: No counting date'],
  },
  {
    // Valid except the data-model rules: a detection date before the escape,
    // and a source strength that the sources do not support.
    fixture: 'tests/fixtures/invalid-data-model.md',
    expected: [
      'data does not match collection schema',
      'date_detected must not be before date_occurred.',
      'An incident with a primary source has source_strength "Primary".',
      'Status Escaped needs source_strength',
    ],
  },
];
const target = path.join(root, 'src/content/incidents/zz-validation-test-fixture.md');

let failed = false;
for (const { fixture, expected } of cases) {
  if (existsSync(target)) {
    console.error(`Stop: ${path.relative(root, target)} already exists. Delete it and run the test again.`);
    process.exit(1);
  }
  try {
    copyFileSync(path.join(root, fixture), target);
    const result = spawnSync(astro, ['sync'], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
    });
    // CI runners force colored output. Remove ANSI codes before matching text.
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.replace(/\x1b\[[0-9;]*m/g, '');

    if (result.status === 0) {
      console.error(`FAIL: astro sync accepted ${fixture}. The schema is not strict enough.`);
      failed = true;
    } else {
      const missing = expected.filter((text) => !output.includes(text));
      if (missing.length > 0) {
        console.error(`FAIL: astro sync rejected ${fixture}, but these expected errors were missing:`);
        for (const m of missing) console.error(`  - ${m}`);
        console.error('\nFull output:\n' + output);
        failed = true;
      } else {
        console.log(`PASS: ${fixture} was rejected for every expected reason.`);
      }
    }
  } finally {
    rmSync(target, { force: true });
  }
}

process.exit(failed ? 1 : 0);
