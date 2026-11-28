// Strict schema for incident files.
// A file that breaks any rule here fails `astro sync`, `astro build` and CI.
// Keep this file, METHODOLOGY.md and CONTRIBUTING.md in agreement.

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  isValidFullDate,
  isValidPartialDate,
  periodStart,
  precisionOf,
  todayUTC,
} from './lib/dates';
import { METHOD_KEYS } from './lib/methods';

const FILE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

const text = (max: number) => z.string().trim().min(1, 'Must not be empty.').max(max);

// Dates must be quoted strings. Unquoted YAML dates are unsafe:
// the parser turns 2025-02-30 into March 2 without an error.
const quotedDate = z.string({
  error: (issue) =>
    issue.input === undefined
      ? 'Required.'
      : 'Write the date in quotes, for example "2025-05-22", "2025-05" or "2025".',
});

/** Day, month or year precision: "2025-05-22", "2025-05" or "2025". */
const partialDate = quotedDate.refine(
  isValidPartialDate,
  'Use a real date as "YYYY-MM-DD", "YYYY-MM" or "YYYY".',
);

/** Day precision only: "2025-05-22". */
const fullDate = quotedDate.refine(isValidFullDate, 'Use a real date as "YYYY-MM-DD".');

const httpUrl = z
  .string()
  .trim()
  .refine((value) => {
    try {
      const u = new URL(value);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Use a full public URL that starts with https:// or http://.');

const source = z.strictObject({
  title: text(300),
  url: httpUrl,
  publisher: text(200),
  date: partialDate,
  primary: z.boolean(),
});

const credit = z.strictObject({
  name: text(200),
  url: httpUrl.optional(),
  note: text(300).optional(),
});

export const incidentSchema = z
  .strictObject({
    title: text(150),
    date_occurred: partialDate,
    date_reported: fullDate,
    ai_company: text(100),
    model: text(150),
    environment: z.enum(['testing', 'real-world']),
    contained_in: text(300),
    status: z.enum(['Escaped', 'Reported', 'Disputed']),
    escape_method: z.enum(METHOD_KEYS),
    summary: text(500),
    sources: z.array(source).min(1, 'List at least one source.'),
    credits: z.array(credit).optional(),
    last_reviewed: fullDate,
  })
  .superRefine((data, ctx) => {
    const today = todayUTC();

    if (periodStart(data.date_occurred) > periodStart(data.date_reported)) {
      ctx.addIssue({
        code: 'custom',
        path: ['date_occurred'],
        message: 'date_occurred must not be after date_reported.',
      });
    }

    for (const key of ['date_occurred', 'date_reported', 'last_reviewed'] as const) {
      if (periodStart(data[key]) > periodStart(today)) {
        ctx.addIssue({ code: 'custom', path: [key], message: `${key} must not be in the future.` });
      }
    }

    if (data.last_reviewed < data.date_reported) {
      ctx.addIssue({
        code: 'custom',
        path: ['last_reviewed'],
        message: 'last_reviewed must not be before date_reported.',
      });
    }

    const urls = new Set<string>();
    data.sources.forEach((s, i) => {
      if (urls.has(s.url)) {
        ctx.addIssue({ code: 'custom', path: ['sources', i, 'url'], message: 'Each source URL must be unique.' });
      }
      urls.add(s.url);
    });

    // Escaped needs a primary source or two sources from different publishers.
    // A reviewer must still confirm that the publishers are independent and credible.
    if (data.status === 'Escaped') {
      const hasPrimary = data.sources.some((s) => s.primary);
      const publishers = new Set(data.sources.map((s) => s.publisher.toLowerCase()));
      if (!hasPrimary && publishers.size < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['status'],
          message:
            'Status Escaped needs one primary source or at least two sources from different publishers.',
        });
      }
    }
  })
  .transform((data) => ({
    ...data,
    date_occurred_precision: precisionOf(data.date_occurred),
  }));

const incidents = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/incidents',
    generateId: ({ entry }) => {
      const name = entry.split('/').pop() ?? entry;
      if (entry.includes('/') || !FILE_NAME.test(name)) {
        throw new Error(
          `Incident file "${entry}" has a bad name. Put it directly in src/content/incidents/. ` +
            'Use lowercase letters, numbers and hyphens, for example 2025-05-anthropic-claude-example.md.',
        );
      }
      return name.replace(/\.md$/, '');
    },
  }),
  schema: incidentSchema,
});

export const collections = { incidents };
