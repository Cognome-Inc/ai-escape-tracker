// Strict schema for incident files.
// A file that breaks any rule here fails `astro sync`, `astro build` and CI.
// Keep this file, METHODOLOGY.md and CONTRIBUTING.md in agreement.

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  countingDate,
  isValidFullDate,
  isValidPartialDate,
  periodEnd,
  periodStart,
  precisionOf,
  todayUTC,
} from './lib/dates';
import { METHOD_KEYS } from './lib/methods';

const FILE_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

/** Stable tracker ID: AET- and three or more digits. Never renumber. */
export const INCIDENT_ID = /^AET-\d{3,}$/;

/** How well the sources back the incident (METHODOLOGY.md section 9). */
export const SOURCE_STRENGTHS = ['Primary', 'Corroborated', 'Single report'] as const;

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
  /** The date the page shows. Leave it out when the page shows none: never guess it. */
  date: partialDate.optional(),
  primary: z.boolean(),
});

const credit = z.strictObject({
  name: text(200),
  url: httpUrl.optional(),
  note: text(300).optional(),
});

// Reach: how far the AI got. Keep in agreement with METHODOLOGY.md section 7.
const reach = z.number().int().min(1, 'reach must be 1 to 5.').max(5, 'reach must be 1 to 5.');

// Optional story beats. Every statement must cite at least one of the incident's sources.
// Write "Not published" when the sources do not cover a beat; it may then have no sources.
const NOT_PUBLISHED = 'Not published';
const STATUS_ORDER = ['Escaped', 'Reported', 'Disputed', 'Borderline'];
const storyItem = z.strictObject({
  label: text(60).optional(),
  date: partialDate.optional(),
  text: text(400),
  sources: z.array(httpUrl).min(1, 'Every story statement needs a source.'),
});
const beat = z.strictObject({
  text: text(900),
  sources: z.array(httpUrl),
  items: z.array(storyItem).optional(),
});
const storyEvent = z.strictObject({
  date: fullDate,
  stop: text(40),
  system: z.enum(['sandbox', 'library', 'internet', 'modal', 'hugging-face', 'openai']),
  text: text(300),
  sources: z.array(httpUrl).min(1, 'Every story event needs a source.'),
});
const storyFigure = z.strictObject({
  key: z.string().regex(/^[a-z_]+$/),
  value: z.number(),
  text: text(300),
  sources: z.array(httpUrl).min(1, 'Every story figure needs a source.'),
});
// Each stage (scene set in src/scripts/story/) draws its own scenes. Quiet,
// words-only scenes work on every stage.
const STAGE_SCENES = {
  library: ['split', 'mission', 'wall', 'notes', 'letters', 'organize', 'route'],
  'film-set': ['cast', 'set', 'fence', 'same-name', 'break-in'],
  'practice-room': ['room', 'out', 'side-door', 'no-alarm'],
  exam: ['booths', 'timed', 'rules', 'board', 'relay', 'caretaker', 'pass'],
  'test-host': ['setup', 'goal', 'dark', 'search', 'new-copy'],
} as const;
const QUIET_SCENES = ['irony', 'foil', 'taken', 'noticed', 'response'] as const;
// Presentation copy for the story player: one entry per frame.
const storyFrame = z.strictObject({
  scene: z.enum([...STAGE_SCENES.library, ...STAGE_SCENES['film-set'], ...STAGE_SCENES['practice-room'], ...STAGE_SCENES.exam, ...STAGE_SCENES['test-host'], ...QUIET_SCENES]),
  label: text(60).optional(),
  headline: text(160),
  text: text(600).optional(),
  caption: text(200).optional(),
  note: text(120).optional(),
  sources: z.array(httpUrl).min(1, 'Every story frame needs a source.'),
  steps: z
    .array(z.strictObject({ label: text(40), date: text(40), text: text(400), sources: z.array(httpUrl).min(1) }))
    .optional(),
  facts: z
    .array(z.strictObject({ system: z.enum(['modal', 'hugging-face', 'openai']), text: text(80), sources: z.array(httpUrl).min(1) }))
    .optional(),
});
const story = z.strictObject({
  /** Short label shown beside the ringed dot on the chart. */
  callout: text(60),
  /** The stage the story is drawn on. The Hugging Face story uses the library. */
  stage: z.enum(['library', 'film-set', 'practice-room', 'exam', 'test-host']).default('library'),
  frames: z.array(storyFrame).min(1),
  mission: beat,
  wall: beat,
  exploit: beat,
  got_what_it_wanted: beat,
  side_quest: beat,
  who_got_hit: beat,
  who_noticed: beat,
  company_response: beat,
  timeline: z.array(storyEvent).optional(),
  figures: z.array(storyFigure).optional(),
});

export const incidentSchema = z
  .strictObject({
    /** Stable ID, for example "AET-007". Numbered oldest escape first. A new incident gets the next number. */
    incident_id: z.string().regex(INCIDENT_ID, 'incident_id must look like "AET-042".'),
    title: text(150),
    date_occurred: partialDate,
    /** Replaces the date text everywhere when the sources give only a bound, for example "April 2026 or later". */
    date_occurred_label: text(60).optional(),
    /** How the escape date was worked out, when the sources do not give it directly, for example "worked out from the paper's start date and day numbers". Shown in brackets after the date. */
    date_occurred_basis: text(120).optional(),
    /** One short line for the incident page, for example a possible overlap with another incident. */
    note: text(300).optional(),
    date_reported: fullDate,
    /** When the operator, the victim or researchers first noticed the escape. Only when the sources give it. */
    date_detected: partialDate.optional(),
    /** Replaces the detection date text when the sources give only a bound, for example "By June 25, 2026". */
    date_detected_label: text(60).optional(),
    ai_company: text(100),
    model: text(150),
    environment: z.enum(['testing', 'real-world']),
    contained_in: text(300),
    /**
     * One or more statuses. Exactly one of Escaped or Reported. Disputed and
     * Borderline are optional and go with either.
     */
    status: z.array(z.enum(['Escaped', 'Reported', 'Disputed', 'Borderline'])).min(1, 'List at least one status.'),
    /** Required with Borderline: why it is open to debate, in one or two plain sentences. */
    borderline_reason: text(300).optional(),
    escape_method: z.enum(METHOD_KEYS),
    reach,
    summary: text(500),
    source_strength: z.enum(SOURCE_STRENGTHS),
    sources: z.array(source).min(1, 'List at least one source.'),
    credits: z.array(credit).optional(),
    last_reviewed: fullDate,
    story: story.optional(),
    // This incident plays another incident's story. The build checks that the target has one.
    story_link: z
      .strictObject({ incident: z.string().regex(/^[a-z0-9-]+$/), callout: text(60), intro: text(300) })
      .optional(),
  })
  .superRefine((data, ctx) => {
    const today = todayUTC();

    // Every incident needs a counting date for the counter (METHODOLOGY.md section 5).
    if (data.date_occurred_label && !countingDate({ ...data, company: data.ai_company })) {
      ctx.addIssue({
        code: 'custom',
        path: ['date_occurred_label'],
        message: 'No counting date: write date_occurred_label as a bound ("April 2026 or later") or a range ("July 25 to 28, 2026").',
      });
    }

    if (periodStart(data.date_occurred) > periodStart(data.date_reported)) {
      ctx.addIssue({
        code: 'custom',
        path: ['date_occurred'],
        message: 'date_occurred must not be after date_reported.',
      });
    }

    if (data.date_detected_label && !data.date_detected) {
      ctx.addIssue({ code: 'custom', path: ['date_detected_label'], message: 'date_detected_label needs date_detected.' });
    }
    if (data.date_detected && periodEnd(data.date_detected) <= periodStart(data.date_occurred)) {
      ctx.addIssue({ code: 'custom', path: ['date_detected'], message: 'date_detected must not be before date_occurred.' });
    }

    for (const key of ['date_occurred', 'date_reported', 'date_detected', 'last_reviewed'] as const) {
      const value = data[key];
      if (value && periodStart(value) > periodStart(today)) {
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

    // Story statements may cite only this incident's own sources.
    if (data.story && data.story_link) {
      ctx.addIssue({ code: 'custom', path: ['story_link'], message: 'Use story or story_link, not both.' });
    }
    if (data.story) {
      const allowed = new Set(data.sources.map((s) => s.url));
      const check = (urls: string[], path: (string | number)[]) =>
        urls.forEach((u, i) => {
          if (!allowed.has(u)) {
            ctx.addIssue({ code: 'custom', path: [...path, i], message: 'Story sources must be listed in sources.' });
          }
        });
      const beats = ['mission', 'wall', 'exploit', 'got_what_it_wanted', 'side_quest', 'who_got_hit', 'who_noticed', 'company_response'] as const;
      for (const b of beats) {
        const bt = data.story[b];
        if (bt.text !== NOT_PUBLISHED && bt.sources.length === 0) {
          ctx.addIssue({ code: 'custom', path: ['story', b, 'sources'], message: `Cite a source, or write "${NOT_PUBLISHED}".` });
        }
        check(bt.sources, ['story', b, 'sources']);
        bt.items?.forEach((it, i) => check(it.sources, ['story', b, 'items', i, 'sources']));
      }
      data.story.timeline?.forEach((e, i) => check(e.sources, ['story', 'timeline', i, 'sources']));
      const stageScenes: readonly string[] = [...STAGE_SCENES[data.story.stage], ...QUIET_SCENES];
      data.story.frames.forEach((f, i) => {
        if (!stageScenes.includes(f.scene)) {
          ctx.addIssue({ code: 'custom', path: ['story', 'frames', i, 'scene'], message: `Scene "${f.scene}" is not part of the "${data.story!.stage}" stage.` });
        }
        check(f.sources, ['story', 'frames', i, 'sources']);
        f.steps?.forEach((st, k) => check(st.sources, ['story', 'frames', i, 'steps', k, 'sources']));
        f.facts?.forEach((ft, k) => check(ft.sources, ['story', 'frames', i, 'facts', k, 'sources']));
      });
      data.story.figures?.forEach((f, i) => check(f.sources, ['story', 'figures', i, 'sources']));
    }

    // Status: exactly one of Escaped or Reported, each status once, and a
    // reason with Borderline.
    if (new Set(data.status).size !== data.status.length) {
      ctx.addIssue({ code: 'custom', path: ['status'], message: 'List each status once.' });
    }
    const base = data.status.filter((s) => s === 'Escaped' || s === 'Reported');
    if (base.length !== 1) {
      ctx.addIssue({ code: 'custom', path: ['status'], message: 'status needs exactly one of Escaped or Reported.' });
    }
    if (data.status.includes('Borderline') && !data.borderline_reason) {
      ctx.addIssue({ code: 'custom', path: ['borderline_reason'], message: 'Borderline needs borderline_reason: say why in one or two plain sentences.' });
    }
    if (data.borderline_reason && !data.status.includes('Borderline')) {
      ctx.addIssue({ code: 'custom', path: ['borderline_reason'], message: 'borderline_reason is only for incidents with status Borderline.' });
    }

    // Source strength must agree with the sources (METHODOLOGY.md section 9).
    // Primary: at least one primary source. Corroborated: no primary source, and
    // sources from at least two different publishers. Single report: no primary
    // source. A reviewer may choose Single report over Corroborated when the
    // publishers repeat each other.
    const hasPrimary = data.sources.some((s) => s.primary);
    const publishers = new Set(data.sources.map((s) => s.publisher.toLowerCase()));
    if (hasPrimary && data.source_strength !== 'Primary') {
      ctx.addIssue({ code: 'custom', path: ['source_strength'], message: 'An incident with a primary source has source_strength "Primary".' });
    }
    if (!hasPrimary && data.source_strength === 'Primary') {
      ctx.addIssue({ code: 'custom', path: ['source_strength'], message: 'source_strength "Primary" needs a source marked primary: true.' });
    }
    if (data.source_strength === 'Corroborated' && publishers.size < 2) {
      ctx.addIssue({ code: 'custom', path: ['source_strength'], message: 'source_strength "Corroborated" needs sources from at least two different publishers.' });
    }

    // Escaped needs a primary source or two independent sources (source
    // strength Primary or Corroborated). A reviewer must still confirm that the
    // publishers are independent and credible.
    if (data.status.includes('Escaped') && data.source_strength === 'Single report') {
      ctx.addIssue({
        code: 'custom',
        path: ['status'],
        message: 'Status Escaped needs source_strength "Primary" or "Corroborated": one primary source or at least two independent sources.',
      });
    }
  })
  .transform((data) => ({
    ...data,
    // Always shown in the same order: Escaped or Reported, then Disputed, then Borderline.
    status: [...data.status].sort((a, b) => STATUS_ORDER.indexOf(a) - STATUS_ORDER.indexOf(b)),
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
